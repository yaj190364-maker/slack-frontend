import { useRoutes } from "react-router-dom";
import SignIn from "../pages/Auth/SignIn";
import SignUp from "../pages/Auth/SignUp";
import BinLayout from "../Layout/BinLayout";
import Home from "../pages/Home/Home";

const AllRoutes = [
    {
        path: "/", element: <BinLayout />,
        children: [
            { path: 'home', element: <Home /> }
        ]
    },
    {
        path: "/auth",
        children: [
            { path: "signin", element: <SignIn /> },
            { path: "signup", element: <SignUp /> },
        ]
    }
]



const Routes = () => {
    const routes = useRoutes(AllRoutes);
    return routes;
}

export default Routes