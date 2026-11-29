import { Outlet } from "react-router-dom";
import Navbar from "./Navbar";

const ProtectedLayout = () => {
    return (
        <>
            <Navbar />

            <main>
                <Outlet />
            </main>
        </>
    );
};

export default ProtectedLayout;