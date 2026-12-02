// import React, { useEffect, useState } from 'react'
// import "./CenterPage.css";
// // import NavLayout from '../components/Layout/NavLayout';
// import { useDispatch, useSelector } from 'react-redux';
// import { getMatchedSkill, getSkills, getUser, myConnection, sendConnectionRequest } from '../config/redux/action/authAction';
// import { useNavigate } from 'react-router-dom';
// import { BASE_URL } from '../config';
// export default function CenterPage() {
//     const navigate = useNavigate();
//     const authState = useSelector((state)=>state.auth);
//     // console.log(authState.skills);
//     const dispatch = useDispatch();
//     // console.log(authState.skillMa;       


//     const [isCurrentUserInConnection, setIsCurrentUserInConnection] = useState(false);
//     const [isConnectionNull, setIsConnectionNull] = useState(true);


//     const handleLogOut = ()=>{
//         localStorage.removeItem("token");
//         navigate("/")
        
//     }

// useEffect(() => {

//     const token = localStorage.getItem("token");

//     // Prevent dashboard access without login
//     if (!token) {
//         navigate("/auth", { replace: true });
//         return;
//     }

//     // Fetch dashboard data only once
//     dispatch(getSkills());
//     dispatch(getUser({ token }));
//     dispatch(getMatchedSkill());
//     dispatch(myConnection());

// }, [dispatch, navigate]);
    

   
//   useEffect(() => {

//     if (!Array.isArray(authState.connections)) return;

//     if (!authState.user || authState.user.length === 0) return;
//     // console.log(authState.user);    
//     const currentUserId = authState.user[0]._id;
// const connection = authState.connections.find((user) => {
//     return user.connectionId === currentUserId;
// });

//     // console.log("Matched connection:", connection);

//     if (connection) {

//         setIsCurrentUserInConnection(true);

//         if (connection.status_accepted === true) {
//             setIsConnectionNull(false);
//         } else {
//             setIsConnectionNull(true);
//         }

//     } else {

//         setIsCurrentUserInConnection(false);
//         setIsConnectionNull(true);

//     }

// }, [authState.connections, authState.user]);


//     return (
        
// <div className='HomePage'>
//         {/* <NavLayout/> */}
//          <div className='mainLeftSide'> 
//             <div className='dashboardHeading'><h1>p2p</h1></div>
//         <div className='leftSide'>
            
//             <div className='dashboardIcons'  >
//                 <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-6">
//                   <path strokeLinecap="round" strokeLinejoin="round" d="m2.25 12 8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25" />
//                   </svg>home
//             </div>
//             <div className='dashboardIcons'>
//                 <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-6">
//                 <path strokeLinecap="round" strokeLinejoin="round" d="m21 21-5.197-5.197m0 0A7.5 7.5 0 1 0 5.196 5.196a7.5 7.5 0 0 0 10.607 10.607Z" />
//                 </svg>Search
//             </div>
//             <div className='dashboardIcons'>
//                 <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-6">
//                 <path strokeLinecap="round" strokeLinejoin="round" d="M4.26 10.147a60.438 60.438 0 0 0-.491 6.347A48.62 48.62 0 0 1 12 20.904a48.62 48.62 0 0 1 8.232-4.41 60.46 60.46 0 0 0-.491-6.347m-15.482 0a50.636 50.636 0 0 0-2.658-.813A59.906 59.906 0 0 1 12 3.493a59.903 59.903 0 0 1 10.399 5.84c-.896.248-1.783.52-2.658.814m-15.482 0A50.717 50.717 0 0 1 12 13.489a50.702 50.702 0 0 1 7.74-3.342M6.75 15a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5Zm0 0v-3.675A55.378 55.378 0 0 1 12 8.443m-7.007 11.55A5.981 5.981 0 0 0 6.75 15.75v-1.5" />
//                 </svg>my skills
//             </div>
            
//             <div className='dashboardIcons' onClick={()=>navigate("/myConnections")}>
//                 <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-6">
//                     <path strokeLinecap="round" strokeLinejoin="round" d="M18 7.5v3m0 0v3m0-3h3m-3 0h-3m-2.25-4.125a3.375 3.375 0 1 1-6.75 0 3.375 3.375 0 0 1 6.75 0ZM3 19.235v-.11a6.375 6.375 0 0 1 12.75 0v.109A12.318 12.318 0 0 1 9.374 21c-2.331 0-4.512-.645-6.374-1.766Z" />
//             </svg>my connections
//             </div>
//             <div className='dashboardIcons' onClick={()=>navigate("/schedule")}>
//                 <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-6">
//                   <path strokeLinecap="round" strokeLinejoin="round" d="m15.75 10.5 4.72-4.72a.75.75 0 0 1 1.28.53v11.38a.75.75 0 0 1-1.28.53l-4.72-4.72M4.5 18.75h9a2.25 2.25 0 0 0 2.25-2.25v-9a2.25 2.25 0 0 0-2.25-2.25h-9A2.25 2.25 0 0 0 2.25 7.5v9a2.25 2.25 0 0 0 2.25 2.25Z" />
//                 </svg> schedule meeting
//                 </div>
//         </div>
//         </div>
//         {/*  */}


        
//         <div className='rightSide'>
//             <div className="navbar">
//                 <div className="leftNav">
//                     search
//                 </div>
//                 <div className="rightNav">
                   
//                     <img
//   src={
//     authState.user?.[0]?.profilePicture
//       ? `${BASE_URL}${authState.user[0].profilePicture}`
//       : "https://img.magnific.com/premium-vector/silver-membership-icon-default-avatar-profile-icon-membership-icon-social-media-user-image-vector-illustration_561158-4195.jpg?semt=ais_hybrid&w=740&q=80"
//   }
//   alt="profilePicture"
// />
  

//                     <p>  {authState.user.length > 0      
//         ? authState.user[0].name
//         : "Loading..."}</p>
//                      <p style={{cursor:"pointer"}} onClick={()=>navigate(`/profilePage/${localStorage.getItem("token")}`)}>profile</p> 
//                      <p onClick={()=>navigate("/skills")} style={{cursor:"pointer"}}>add</p> 
//                      <p onClick={handleLogOut} style={{cursor:"pointer"}}>Logout</p>   
//                 </div>  
//                 </div>
                                                                                
//         <div className="firstRowBoxesMain">
//         <div className='firstRowBoxes'>
//             <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-6">
//   <path strokeLinecap="round" strokeLinejoin="round" d="M6.429 9.75 2.25 12l4.179 2.25m0-4.5 5.571 3 5.571-3m-11.142 0L2.25 7.5 12 2.25l9.75 5.25-4.179 2.25m0 0L21.75 12l-4.179 2.25m0 0 4.179 2.25L12 21.75 2.25 16.5l4.179-2.25m11.142 0-5.571 3-5.571-3" />
// </svg>
                
//             <h5>Total Skills</h5>
//             <h4>8</h4>
//             <p>Skills you have listed</p>
//         </div>
        
//         <div className='firstRowBoxes'>
//             <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-6">
//                 <path strokeLinecap="round" strokeLinejoin="round" d="M7.5 21 3 16.5m0 0L7.5 12M3 16.5h13.5m0-13.5L21 7.5m0 0L16.5 12M21 7.5H7.5" />
//             </svg>

//             <h5>Exchange Request</h5>
//             <h4>3</h4>
//             <p>Active Requests</p>
//         </div>
//         <div className='firstRowBoxes'>
//             <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="size-6">
//                     <path strokeLinecap="round" strokeLinejoin="round" d="M18 7.5v3m0 0v3m0-3h3m-3 0h-3m-2.25-4.125a3.375 3.375 0 1 1-6.75 0 3.375 3.375 0 0 1 6.75 0ZM3 19.235v-.11a6.375 6.375 0 0 1 12.75 0v.109A12.318 12.318 0 0 1 9.374 21c-2.331 0-4.512-.645-6.374-1.766Z" />
//             </svg>

//             <h5>Successful Exchange</h5>
//             <h4>2</h4>
//             <p>Completed so far</p>
//             </div>
//         </div>





//         {/* <h3 style={{marginLeft:"2rem"}}> Your skills</h3> */}
//         {/* <div className='skillCardMain'>
            
//             {authState.skills.map((skill)=>{
//            return ( <div className='skillCard' >

           
//                 <p style={{fontWeight:"bold", fontSize:"25px", paddingInline:"1rem"}}> {skill.name}</p>
//                <p style={{color:"grey",fontWeight:"500",paddingInline:"1rem",fontSize:"17px"}}> {skill.category}</p>
//                <p style={{paddingInline:"1rem"}}>{skill.description}</p>
//                 <div className='spanElement'> <span>offering</span></div>
//             </div>);
//             })}
//         </div> */}



//             <div className="skillCardMain">

//     {authState.skills.map((skill) => (
//         <div className="skillCard" key={skill._id}>

//             <div className="skillCardTop">
//                 <span className="skillStatus">
//                     Offering
//                 </span>

//                 <div className="skillIcon">
//                     <svg
//                         xmlns="http://www.w3.org/2000/svg"
//                         fill="none"
//                         viewBox="0 0 24 24"
//                         strokeWidth={1.7}
//                         stroke="currentColor"
//                     >
//                         <path
//                             strokeLinecap="round"
//                             strokeLinejoin="round"
//                             d="M17.25 6.75 21 12l-3.75 5.25M6.75 6.75 3 12l3.75 5.25M14.25 4.5l-4.5 15"
//                         />
//                     </svg>
//                 </div>
//             </div>

//             <h3>{skill.name}</h3>

//             <p className="skillCategory">
//                 {skill.category}
//             </p>

//             <div className="skillCardBottom">
//                 <span>My Skill</span>
//                 <span className="skillArrow">↗</span>
//             </div>

//         </div>
//     ))}

// </div>


//            <div className="peoplesContainer">

//     <div className="suggestedHeader">
//         <h1>Suggested Skills</h1>

//         {authState.skillMatchedUsers.length > 3 && (
//             <button onClick={() => navigate("/allMatchedSkills")}>
//                 See All →
//             </button>
//         )}
//     </div>

//     {authState.skillMatchedUsers.slice(0, 3).map((match) => {

//         const connection = authState.connections?.find((conn) =>
//             conn.userId?._id === match.user._id ||
//             conn.connectionId === match.user._id
//         );

//         return (
//             <div
//                 className="peoplesMain"
//                 key={match.user._id + match.skillName}
//                 onClick={() => navigate(`/profilePage/${match.user.token}`)}
//                 style={{ cursor: "pointer" }}
//             >

//                 <div className="profile">
//                     <img
//                         src={
//                             match.user.profilePicture
//                                 ? `${BASE_URL}${match.user.profilePicture}`
//                                 : "https://img.magnific.com/premium-vector/silver-membership-icon-default-avatar-profile-icon-membership-icon-social-media-user-image-vector-illustration_561158-4195.jpg?semt=ais_hybrid&w=740&q=80"
//                         }
//                         alt="profilePicture"
//                     />
//                 </div>

//                 <div className="peoplesInfo">
//                     <h5>{match.user.name}</h5>
//                     <p>Offering {match.skillName}</p>
//                     <p>{match.level}</p>
//                 </div>

//                 <button
//                     className="requestBTN"
//                     onClick={(e) => {
//                         e.stopPropagation();

//                         if (!connection) {
//                             dispatch(sendConnectionRequest({
//                                 token: localStorage.getItem("token"),
//                                 connectionId: match.user._id
//                             }));
//                         }
//                     }}
//                     disabled={!!connection}
//                 >
//                     {!connection
//                         ? "Send Request"
//                         : connection.status_accepted
//                             ? "Connected"
//                             : "Pending..."
//                     }
//                 </button>

//             </div>
//         );
//     })}

// </div>
//         </div>



//     </div>  

//     // </div>

// )
// }
 



import React, { useEffect, useState } from "react";
import "./CenterPage.css";
import { reset } from "../config/redux/reducer/authReducer/authReducer";
import { useDispatch, useSelector } from "react-redux";
import {
  getMatchedSkill,
  getSkills,
  getUser,
  myConnection,
  sendConnectionRequest,
  searchOfferedSkills
} from "../config/redux/action/authAction";

import { useNavigate } from "react-router-dom";
import { BASE_URL } from "../config";

const DEFAULT_AVATAR =
  "https://ui-avatars.com/api/?name=User&background=e8eaff&color=5555cc";

export default function CenterPage() {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const authState = useSelector((state) => state.auth);

  const skills = Array.isArray(authState.skills)
    ? authState.skills
    : [];

  const matches = Array.isArray(authState.skillMatchedUsers)
    ? authState.skillMatchedUsers
    : [];

  const connections = Array.isArray(authState.connections)
    ? authState.connections
    : [];

  const user = authState.user?.[0] || null;

  const [loading, setLoading] = useState(true);
  const [requesting, setRequesting] = useState({});
  const [requestErrors, setRequestErrors] = useState({});
  const [search, setSearch] = useState("");
  // const [skillsLoading, setSkillsLoading] = useState(true);
  const [offeredSearchResults, setOfferedSearchResults] = useState([]);
const [searchLoading, setSearchLoading] = useState(false);
  const token = localStorage.getItem("token");




//   useEffect(() => {
//     const fetchData = async () => {
//         try {
//             // const token = localStorage.getItem("token");

//             await dispatch(getSkills());
//         } catch (error) {
//             console.error("Error fetching skills:", error);
//         } finally {
//             setSkillsLoading(false);
//         }
//     };

//     fetchData();
// }, [dispatch]);

useEffect(() => {
  const query = search.trim();

  if (!query) {
    setOfferedSearchResults([]);
    setSearchLoading(false);
    return;
  }

  if (!token) return;

  let active = true;

  setSearchLoading(true);

  const timer = setTimeout(async () => {
    try {
      const result = await dispatch(
        searchOfferedSkills({
          search: query,
          token
        })
      );

      if (result.meta.requestStatus === "fulfilled" && active) {
        setOfferedSearchResults(result.payload);
      } else if (active) {
        setOfferedSearchResults([]);
        console.error("Skill search failed:", result.payload);
      }
    } catch (error) {
      if (active) {
        setOfferedSearchResults([]);
      }

      console.error("Search error:", error);
    } finally {
      if (active) {
        setSearchLoading(false);
      }
    }
  }, 400);

  return () => {
    active = false;
    clearTimeout(timer);
  };
}, [search, token, dispatch]);

  // Fetch dashboard data
  useEffect(() => {
    if (!token) {
      navigate("/auth", { replace: true });
      return;
    }

    let active = true;

    const loadDashboard = async () => {
      try {
        await Promise.all([
          dispatch(getSkills()),
          dispatch(getUser({ token })),
          dispatch(getMatchedSkill()),
          dispatch(myConnection())
        ]);
      } catch (error) {
        console.error("Dashboard loading error:", error);
      } finally {
        if (active) setLoading(false);
      }
    };

    loadDashboard();

    return () => {
      active = false;
    };
  }, [dispatch, navigate, token]);

  const goToProfile = () => {
    if (user?.token || token) {
      navigate(`/profilePage/${user?.token || token}`);
    }
  };

  const handleLogout =  () => {
    localStorage.removeItem("token");
    dispatch(reset());
    navigate("/auth", { replace: true });
  };

  const getConnection = (userId) => {
    return connections.find((connection) => {
      const firstId =
        connection.userId?._id || connection.userId;

      const secondId =
        connection.connectionId?._id || connection.connectionId;

      return (
        String(firstId) === String(userId) ||
        String(secondId) === String(userId)
      );
    });
  };

  const handleConnectionRequest = async (userId) => {
    if (!userId || requesting[userId] || getConnection(userId)) {
      return;
    }

    setRequesting((previous) => ({
      ...previous,
      [userId]: true
    }));

    setRequestErrors((previous) => ({
      ...previous,
      [userId]: ""
    }));

    try {
      const result = await dispatch(
        sendConnectionRequest({
          token,
          connectionId: userId
        })
      );

      if (result?.meta?.requestStatus === "rejected") {
        throw new Error(
          result.payload?.message ||
          result.error?.message ||
          "Request could not be sent."
        );
      }

      await dispatch(myConnection());

    } catch (error) {
      console.error(error);

      setRequestErrors((previous) => ({
        ...previous,
        [userId]: error.message || "Something went wrong."
      }));

    } finally {
      setRequesting((previous) => ({
        ...previous,
        [userId]: false
      }));
    }
  };

  // const filteredMatches = matches.filter((match) => {
  //   const name = match.user?.name || "";
  //   const skill = match.skillName || "";

  //   return (
  //     name.toLowerCase().includes(search.toLowerCase()) ||
  //     skill.toLowerCase().includes(search.toLowerCase())
  //   );
  // });

  const peopleToDisplay = search.trim()
  ? offeredSearchResults
  : matches;

  const acceptedConnections = connections.filter(
    (connection) => connection.status_accepted === true
  );

  const getAvatar = (picture) => {
    return picture
      ? `${BASE_URL}${picture}`
      : DEFAULT_AVATAR;
  };

  // Loading screen
  if (loading) {
    return (
      <div className="dashboardLoading">
        <div className="loadingSpinner"></div>
        <p>Preparing your dashboard...</p>
      </div>
    );
  }

  // User without skills gets a separate empty state
  if (skills.length === 0) {
    return (
      <div className="emptyDashboard">
        <div className="emptyNavbar">
          <h2>p2p<span>.</span></h2>

          <div className="emptyNavbarRight">
            <button onClick={handleLogout}>
              Logout
            </button>
          </div>
        </div>

        <div className="emptyContent">
          <div className="emptyIllustration">
            <svg
              viewBox="0 0 120 120"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <rect
                x="17"
                y="17"
                width="86"
                height="86"
                rx="24"
                fill="#EDEEFF"
              />
              <path
                d="M38 44H82M38 60H82M38 76H66"
                stroke="#6266DC"
                strokeWidth="5"
                strokeLinecap="round"
              />
              <circle
                cx="82"
                cy="79"
                r="13"
                fill="#7779E8"
              />
              <path
                d="M82 73V85M76 79H88"
                stroke="white"
                strokeWidth="3"
                strokeLinecap="round"
              />
            </svg>
          </div>

          <span className="emptyBadge">
            START YOUR JOURNEY
          </span>

          <h1>
            Your skills journey
            <br />
            starts here.
          </h1>

          <p>
            You haven't added any skills yet. Add the skills
            you can teach and discover people who can teach
            you something new.
          </p>

           <button
            className="primaryButton"
            onClick={() => navigate("/skills")}
          >
            + Add Your First Skill
          </button>

          <span className="emptyHint">
            It only takes a few minutes to get started.
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="dashboard">

      {/* SIDEBAR */}
      <aside className="dashboardSidebar">

        <div
          className="dashboardLogo"
          onClick={() => navigate("/")}
        >
          p2p<span>.</span>
        </div>

        <p className="sidebarLabel">MENU</p>

        <nav className="sidebarNavigation">

          <button
            className="sidebarItem active"
            onClick={() => navigate("/home")}
          >
            <span>⌂</span>
            Home
          </button>

          <button
            className="sidebarItem"
            onClick={() => navigate("/allMatchedSkills")}
          >
            <span>⌕</span>
            Discover
          </button>

          <button
            className="sidebarItem"
            onClick={() => navigate("/skills")}
          >
            <span>◇</span>
            My Skills
          </button>

          <button
            className="sidebarItem"
            onClick={() => navigate("/myConnections")}
          >
            <span>♧</span>
            My Connections
          </button>

          <button
            className="sidebarItem"
            onClick={() => navigate("/schedule")}
          >
            <span>▣</span>
            Meetings
          </button>

        </nav>

        <div className="sidebarBottom">

          <div className="sidebarHelp">
            <span>✦</span>
            <h4>Keep learning!</h4>
            <p>
              Share your knowledge and grow together.
            </p>
          </div>

          <button
            className="sidebarItem logoutItem"
            onClick={handleLogout}
          >
            <span>↪</span>
            Logout
          </button>

        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className="dashboardMain">

        {/* NAVBAR */}
        <header className="dashboardNavbar">

          <div className="navbarSearch">
            <span>⌕</span>

            <input
              type="text"
              placeholder="Search people or skills..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="navbarUser">

            <div className="userGreeting">
              <span>Welcome back,</span>
              <strong>{user?.name || "Learner"}</strong>
            </div>

            {/* Clicking profile picture opens profile */}
            <button
              className="navbarAvatar"
              onClick={goToProfile}
              title="View profile"
              aria-label="Open your profile"
            >
              <img
                src={getAvatar(user?.profilePicture)}
                alt="Your profile"
              />
            </button>

          </div>

        </header>

        <div className="dashboardContent">

          {/* WELCOME */}
          <section className="welcomeSection">

            <div>
              <span className="welcomeTag">
                YOUR LEARNING SPACE
              </span>

              <h1>
                Discover. Connect. <span>Exchange.</span>
              </h1>

              <p>
                Turn your knowledge into opportunities
                and learn something new every day.
              </p>
            </div>

            <button
              className="addSkillButton"
              onClick={() => navigate("/skills")}
            >
              + Add Skill
            </button>

          </section>

          {/* STATISTICS */}
          <section className="statsGrid">

            <div className="statCard">
              <div className="statIcon purpleIcon">◇</div>
              <div>
                <p>My Skills</p>
                <h2>{skills.length}</h2>
                <span>Skills listed by you</span>
              </div>
            </div>

            <div className="statCard">
              <div className="statIcon blueIcon">♧</div>
              <div>
                <p>Connections</p>
                <h2>{connections.length}</h2>
                <span>
                  {acceptedConnections.length} accepted
                </span>
              </div>
            </div>

            <div className="statCard">
              <div className="statIcon orangeIcon">✦</div>
              <div>
                <p>Skill Matches</p>
                <h2>{matches.length}</h2>
                <span>People you can learn from</span>
              </div>
            </div>

          </section>

          {/* MY SKILLS */}
          <section className="dashboardSection">

            <div className="sectionHeader">
              <div>
                <span className="sectionEyebrow">
                  YOUR EXPERTISE
                </span>
                <h2>My Skills</h2>
              </div>

              <button
                className="textButton"
                onClick={() => navigate("/skills")}
              >
                Manage Skills →
              </button>
            </div>

            <div className="skillsGrid">

              {skills.slice(0, 4).map((skill) => (

                <div
                  className="skillCard"
                  key={skill._id || skill.name}
                >

                  <div className="skillCardTop">
                    <div className="skillCardIcon">
                      ◇
                    </div>

                    <span className="offeringBadge">
                      OFFERING
                    </span>
                  </div>

                  <h3>{skill.name}</h3>

                  <p>
                    {skill.category || "General"}
                  </p>

                  <div className="skillCardFooter">
                    <span>My expertise</span>
                    <span>↗</span>
                  </div>

                </div>

              ))}

            </div>

            {skills.length > 4 && (
              <button
                className="textButton skillSeeAll"
                onClick={() => navigate("/skills")}
              >
                View all {skills.length} skills →
              </button>
            )}

          </section>

          {/* SUGGESTED PEOPLE */}
          <section className="dashboardSection peopleSection">

            <div className="sectionHeader">

              <div>
                <span className="sectionEyebrow">
                  GROW YOUR NETWORK
                </span>
                <h2>People you may like</h2>
              </div>

              <button
                className="textButton"
                onClick={() => navigate("/allMatchedSkills")}
              >
                Explore all →
              </button>

            </div>

            <div className="peopleList">

  {searchLoading ? (
    <div className="noMatches">
      <div className="loadingSpinner"></div>
      <h3>Searching skills...</h3>
      <p>Finding people who offer this skill.</p>
    </div>
  ) : (
    <>
      {peopleToDisplay.slice(0, 5).map((match, index) => {

        const matchedUser = match.user;

        if (!matchedUser?._id) return null;

        const connection = getConnection(matchedUser._id);

        const isConnected =
          connection?.status_accepted === true;

        const isPending = !!connection && !isConnected;

        return (
          <div
            className="personCard"
            key={match._id || `${matchedUser._id}-${match.skillName}-${index}`}
          >

            <div className="personAvatar">
              <img
                src={getAvatar(matchedUser.profilePicture)}
                alt={matchedUser.name || "User"}
              />
            </div>

            <div className="personInfo">

              <h3>{matchedUser.name || "Learner"}</h3>

              <p>
                Offering{" "}
                <strong>{match.skillName}</strong>
              </p>

              <span>
                Level: {match.level || "Not specified"}
              </span>

              {match.description && (
                <p>{match.description}</p>
              )}

            </div>

            <div className="personActions">

              <button
                className={`requestButton ${
                  isConnected ? "connectedButton" : ""
                }`}
                disabled={
                  !!connection || !!requesting[matchedUser._id]
                }
                onClick={() =>
                  handleConnectionRequest(matchedUser._id)
                }
              >
                {requesting[matchedUser._id]
                  ? "Sending..."
                  : isConnected
                  ? "Connected ✓"
                  : isPending
                  ? "Pending..."
                  : "Connect +"}
              </button>

              {requestErrors[matchedUser._id] && (
                <span className="requestError">
                  {requestErrors[matchedUser._id]}
                </span>
              )}

            </div>

          </div>
        );
      })}

      {peopleToDisplay.length === 0 && (
        <div className="noMatches">
          <div>✦</div>

          <h3>
            {search.trim()
              ? "No one is offering this skill"
              : "No suggestions available yet"}
          </h3>

          <p>
            {search.trim()
              ? `We couldn't find anyone offering "${search}". Try another skill name.`
              : "Keep adding skills and check back for new learning opportunities."}
          </p>

          {!search.trim() && (
            <button onClick={() => navigate("/skills")}>
              Manage my skills
            </button>
          )}
        </div>
      )}
    </>
  )}

</div>

          </section>

          <footer className="dashboardFooter">
            Made for learners, by learners. <span>p2p.</span>
          </footer>

        </div>

      </main>

    </div>
  );
}
