
import React, { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import socket from "../config/socket";
import "./VideoCall.css";

export default function VideoCall() {
    const { meetingId } = useParams();
    const navigate = useNavigate();

    const localVideoRef = useRef(null);
    const remoteVideoRef = useRef(null);
    const videoCallPageRef = useRef(null);

    const localStreamRef = useRef(null);
    const remoteStreamRef = useRef(null);
    const peerConnectionRef = useRef(null);
    const screenStreamRef = useRef(null);

    const pendingCandidatesRef = useRef([]);
    const isOffererRef = useRef(false);
    const meetingJoinedRef = useRef(false);

    const [callStatus, setCallStatus] = useState("Preparing your camera...");
    const [error, setError] = useState("");

    const [micOn, setMicOn] = useState(true);
    const [cameraOn, setCameraOn] = useState(true);
    const [remoteStream, setRemoteStream] = useState(null);
    const [isScreenSharing, setIsScreenSharing] = useState(false);
    const [isFullscreen, setIsFullscreen] = useState(false);

    useEffect(() => {
        let mounted = true;

        const configuration = {
            iceServers: [
                {
                    urls: "stun:stun.l.google.com:19302"
                }
            ]
        };

        // Create one peer connection per participant pair
        const createPeerConnection = () => {
            if (peerConnectionRef.current) {
                return peerConnectionRef.current;
            }

            const pc = new RTCPeerConnection(configuration);

            peerConnectionRef.current = pc;

            // Add local camera and microphone
            if (localStreamRef.current) {
                localStreamRef.current.getTracks().forEach((track) => {
                    pc.addTrack(track, localStreamRef.current);
                });
            }

            // Send ICE candidates
            pc.onicecandidate = (event) => {
                if (event.candidate && socket.connected) {
                    socket.emit("webrtc:ice-candidate", {
                        meetingId,
                        candidate: event.candidate
                    });
                }
            };

            // Receive remote media
            pc.ontrack = (event) => {
                let stream = event.streams?.[0];

                if (!stream) {
                    if (!remoteStreamRef.current) {
                        remoteStreamRef.current = new MediaStream();
                    }

                    stream = remoteStreamRef.current;

                    if (
                        !stream.getTracks().some(
                            (track) => track.id === event.track.id
                        )
                    ) {
                        stream.addTrack(event.track);
                    }
                }

                remoteStreamRef.current = stream;

                if (mounted) {
                    setRemoteStream(stream);
                }
            };

            pc.onconnectionstatechange = () => {
                if (!mounted) return;

                if (pc.connectionState === "connected") {
                    setCallStatus("Connected");
                } else if (pc.connectionState === "connecting") {
                    setCallStatus("Connecting...");
                } else if (
                    pc.connectionState === "failed" ||
                    pc.connectionState === "disconnected"
                ) {
                    setCallStatus("Connection interrupted");
                } else if (pc.connectionState === "closed") {
                    setCallStatus("Call ended");
                }
            };

            return pc;
        };

        // Add ICE candidates received before remote description
        const addPendingCandidates = async (pc) => {
            const candidates = [...pendingCandidatesRef.current];

            pendingCandidatesRef.current = [];

            for (const candidate of candidates) {
                try {
                    await pc.addIceCandidate(candidate);
                } catch (err) {
                    console.error("Pending ICE candidate error:", err);
                }
            }
        };

        // Host creates and sends offer
        const createOffer = async () => {
            try {
                if (!isOffererRef.current) return;

                const pc = createPeerConnection();

                // Avoid creating duplicate offers
                if (pc.signalingState !== "stable") {
                    return;
                }

                const offer = await pc.createOffer();

                await pc.setLocalDescription(offer);

                socket.emit("webrtc:offer", {
                    meetingId,
                    offer: pc.localDescription
                });

                if (mounted) {
                    setCallStatus("Calling participant...");
                }

            } catch (err) {
                console.error("Offer error:", err);

                if (mounted) {
                    setError("Could not start the video connection.");
                }
            }
        };

        // Participant receives offer and sends answer
        const handleOffer = async ({ offer }) => {
            try {
                const pc = createPeerConnection();

                if (pc.signalingState !== "stable") {
                    console.warn("Cannot accept offer in current signaling state.");
                    return;
                }

                await pc.setRemoteDescription(offer);

                await addPendingCandidates(pc);

                const answer = await pc.createAnswer();

                await pc.setLocalDescription(answer);

                socket.emit("webrtc:answer", {
                    meetingId,
                    answer: pc.localDescription
                });

                if (mounted) {
                    setCallStatus("Connecting...");
                }

            } catch (err) {
                console.error("Offer handling error:", err);

                if (mounted) {
                    setError("Could not accept the video connection.");
                }
            }
        };

        // Host receives answer
        const handleAnswer = async ({ answer }) => {
            try {
                const pc = peerConnectionRef.current;

                if (!pc) return;

                await pc.setRemoteDescription(answer);

                await addPendingCandidates(pc);

                if (mounted) {
                    setCallStatus("Connecting...");
                }

            } catch (err) {
                console.error("Answer error:", err);
            }
        };

        // Receive ICE candidate
        const handleIceCandidate = async ({ candidate }) => {
            try {
                const pc = peerConnectionRef.current;

                if (!pc || !pc.remoteDescription) {
                    pendingCandidatesRef.current.push(candidate);
                    return;
                }

                await pc.addIceCandidate(candidate);

            } catch (err) {
                console.error("ICE candidate error:", err);
            }
        };

        // Another participant joined
        const handlePeerJoined = ({ userName }) => {
            if (!mounted) return;

            setCallStatus(`${userName || "Participant"} joined. Connecting...`);

            // Only the host creates the offer
            if (isOffererRef.current) {
                createOffer();
            }
        };

        // Other participant left
        const handlePeerLeft = () => {
            if (peerConnectionRef.current) {
                peerConnectionRef.current.ontrack = null;
                peerConnectionRef.current.onicecandidate = null;
                peerConnectionRef.current.close();
                peerConnectionRef.current = null;
            }

            remoteStreamRef.current = null;
            pendingCandidatesRef.current = [];

            if (mounted) {
                setRemoteStream(null);
                setCallStatus("The other participant left the meeting.");
            }
        };

        // Socket connection successful
        const handleConnect = () => {
            if (meetingJoinedRef.current) return;

            meetingJoinedRef.current = true;

            socket.emit("meeting:join", { meetingId }, async (response) => {
                if (!mounted) return;

                if (!response?.success) {
                    setError(response?.message || "Unable to join meeting.");
                    return;
                }

                isOffererRef.current = response.role === "host";

                setCallStatus("Joined meeting. Waiting for participant...");

                // If host joins after participant, host creates the offer.
                // If host joins first, handlePeerJoined creates the offer.
                if (
                    isOffererRef.current &&
                    response.peers?.length > 0
                ) {
                    await createOffer();
                }
            });
        };

        const handleConnectError = (err) => {
            if (mounted) {
                setError(err.message || "Socket connection failed.");
            }
        };

        // Start camera, microphone and socket connection
        const startCall = async () => {
            try {
                const token = localStorage.getItem("token");

                if (!token) {
                    setError("Please log in before joining a meeting.");
                    setCallStatus("Authentication required");
                    return;
                }

                if (!navigator.mediaDevices?.getUserMedia) {
                    setError("Camera and microphone access are not available.");
                    return;
                }

                const stream = await navigator.mediaDevices.getUserMedia({
                    video: true,
                    audio: true
                });

                if (!mounted) {
                    stream.getTracks().forEach((track) => track.stop());
                    return;
                }

                localStreamRef.current = stream;

                if (localVideoRef.current) {
                    localVideoRef.current.srcObject = stream;
                }

                socket.auth = { token };

                // Register listeners before connecting
                socket.on("webrtc:offer", handleOffer);
                socket.on("webrtc:answer", handleAnswer);
                socket.on("webrtc:ice-candidate", handleIceCandidate);
                socket.on("meeting:peer-joined", handlePeerJoined);
                socket.on("meeting:peer-left", handlePeerLeft);
                socket.on("connect", handleConnect);
                socket.on("connect_error", handleConnectError);

                if (socket.connected) {
                    handleConnect();
                } else {
                    socket.connect();
                }

            } catch (err) {
                console.error("Camera/microphone error:", err);

                if (mounted) {
                    setError(
                        "Unable to access camera or microphone. Check browser permissions."
                    );
                }
            }
        };

        startCall();

        // Cleanup
        return () => {
            mounted = false;

            socket.off("connect", handleConnect);
            socket.off("connect_error", handleConnectError);
            socket.off("webrtc:offer", handleOffer);
            socket.off("webrtc:answer", handleAnswer);
            socket.off("webrtc:ice-candidate", handleIceCandidate);
            socket.off("meeting:peer-joined", handlePeerJoined);
            socket.off("meeting:peer-left", handlePeerLeft);

            if (socket.connected) {
                socket.emit("meeting:leave", { meetingId });
            }

            meetingJoinedRef.current = false;
            isOffererRef.current = false;

            if (peerConnectionRef.current) {
                peerConnectionRef.current.close();
                peerConnectionRef.current = null;
            }

            if (localStreamRef.current) {
                localStreamRef.current.getTracks().forEach((track) => track.stop());
                localStreamRef.current = null;
            }

            if (screenStreamRef.current) {
                screenStreamRef.current.getTracks().forEach((track) => track.stop());
                screenStreamRef.current = null;
            }

            remoteStreamRef.current = null;
        };

    }, [meetingId]);


    // Display remote video
    useEffect(() => {
        if (remoteVideoRef.current) {
            remoteVideoRef.current.srcObject = remoteStream;
        }
    }, [remoteStream]);


    // Fullscreen state
    useEffect(() => {
        const handleFullscreenChange = () => {
            setIsFullscreen(Boolean(document.fullscreenElement));
        };

        document.addEventListener("fullscreenchange", handleFullscreenChange);

        return () => {
            document.removeEventListener(
                "fullscreenchange",
                handleFullscreenChange
            );
        };
    }, []);


    // Microphone toggle
    const toggleMic = () => {
        if (!localStreamRef.current) return;

        const newState = !micOn;

        localStreamRef.current.getAudioTracks().forEach((track) => {
            track.enabled = newState;
        });

        setMicOn(newState);
    };


    // Camera toggle
    const toggleCamera = () => {
        if (!localStreamRef.current) return;

        const newState = !cameraOn;

        localStreamRef.current.getVideoTracks().forEach((track) => {
            track.enabled = newState;
        });

        setCameraOn(newState);
    };


    // Stop screen sharing and restore camera
    const stopScreenSharing = async () => {
        try {
            const cameraTrack = localStreamRef.current?.getVideoTracks()[0];
            const pc = peerConnectionRef.current;

            const videoSender = pc?.getSenders().find(
                (sender) => sender.track?.kind === "video"
            );

            if (videoSender && cameraTrack) {
                await videoSender.replaceTrack(cameraTrack);
            }

            if (cameraTrack) {
                cameraTrack.enabled = cameraOn;
            }

            screenStreamRef.current?.getTracks().forEach((track) => {
                track.stop();
            });

            screenStreamRef.current = null;

            if (localVideoRef.current) {
                localVideoRef.current.srcObject = localStreamRef.current;
            }

            setIsScreenSharing(false);

        } catch (err) {
            console.error("Error stopping screen share:", err);
        }
    };


    // Start screen sharing
    const startScreenSharing = async () => {
        try {
            const pc = peerConnectionRef.current;

            if (!pc || !remoteStreamRef.current) {
                alert("Please connect to the participant first.");
                return;
            }

            const screenStream = await navigator.mediaDevices.getDisplayMedia({
                video: true,
                audio: false
            });

            const screenTrack = screenStream.getVideoTracks()[0];

            const videoSender = pc.getSenders().find(
                (sender) => sender.track?.kind === "video"
            );

            if (!videoSender) {
                screenStream.getTracks().forEach((track) => track.stop());
                alert("Video connection is not ready yet.");
                return;
            }

            await videoSender.replaceTrack(screenTrack);

            screenStreamRef.current = screenStream;

            if (localVideoRef.current) {
                localVideoRef.current.srcObject = screenStream;
            }

            setIsScreenSharing(true);

            screenTrack.onended = () => {
                stopScreenSharing();
            };

        } catch (err) {
            console.error("Screen sharing error:", err);
        }
    };


    // Leave meeting
    const leaveMeeting = () => {
        socket.emit("meeting:leave", { meetingId });

        if (screenStreamRef.current) {
            screenStreamRef.current.getTracks().forEach((track) => track.stop());
            screenStreamRef.current = null;
        }

        if (peerConnectionRef.current) {
            peerConnectionRef.current.close();
            peerConnectionRef.current = null;
        }

        if (localStreamRef.current) {
            localStreamRef.current.getTracks().forEach((track) => track.stop());
            localStreamRef.current = null;
        }

        navigate("/schedule");
    };


    // Fullscreen toggle
    const toggleFullscreen = async () => {
        try {
            if (!document.fullscreenElement) {
                await videoCallPageRef.current?.requestFullscreen();
            } else {
                await document.exitFullscreen();
            }
        } catch (err) {
            console.error("Fullscreen error:", err);
        }
    };


    return (
        <div className="videoCallPage" ref={videoCallPageRef}>

            <div className="videoCallHeader">
                <h2>Skill Exchange Meeting</h2>
                <p>Meeting ID: {meetingId}</p>
            </div>

            <div className="videoCallStatus">
                {callStatus}
            </div>

            {error && (
                <div className="videoCallError">
                    {error}
                </div>
            )}

            <div className="videoGrid">

                <div className="videoBox">
                    <video
                        ref={localVideoRef}
                        autoPlay
                        muted
                        playsInline
                    />
                    <span>You</span>
                </div>

                <div className="videoBox">
                    <video
                        ref={remoteVideoRef}
                        autoPlay
                        playsInline
                    />

                    {!remoteStream && (
                        <div className="waitingMessage">
                            Waiting for the other participant...
                        </div>
                    )}

                    <span>Participant</span>
                </div>

            </div>

            <div className="videoControls">

                <button
                    className={!micOn ? "controlActive" : ""}
                    onClick={toggleMic}
                >
                    {micOn ? "🎤 Mute" : "🔇 Unmute"}
                </button>

                <button
                    className={!cameraOn ? "controlActive" : ""}
                    onClick={toggleCamera}
                >
                    {cameraOn ? "📷 Camera Off" : "Camera On"}
                </button>

                <button
                    className={isScreenSharing ? "controlActive" : ""}
                    onClick={isScreenSharing ? stopScreenSharing : startScreenSharing}
                >
                    {isScreenSharing ? "Stop Sharing" : "Share Screen"}
                </button>

                <button onClick={toggleFullscreen}>
                    {isFullscreen ? "Exit Fullscreen" : "Full Screen"}
                </button>

                <button
                    className="leaveCallBtn"
                    onClick={leaveMeeting}
                >
                    Leave Meeting
                </button>

            </div>

        </div>
    );
}
