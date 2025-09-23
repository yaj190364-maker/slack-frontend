import { VStack, Box, HStack, Image, Text, useConst } from "@chakra-ui/react";
import { FaHome } from "react-icons/fa";
import { Link } from "react-router-dom";
import { useContext, useEffect, useState } from "react";
import State from "../State";
import StateModal from "../Modal/StateModal";
import { AuthContext } from "../../context/AuthProvider";
import { STATUS, METHOD, REQUEST } from "../../constants/chat";
import { useMemo } from "react";
import { SocketContext } from "../../context/SocketProvider";


const SideBar = () => {
    const { auth } = useContext(AuthContext);
    const { socket } = useContext(SocketContext);
    const displayColor = [
        { state: "offline", color: 'red' },
        { state: "online", color: "palegreen" },
        { state: "sleep", color: "orange" }
    ]

    const [stateModalFlag, setStateModalFlag] = useState(false);

    

    return (
        <VStack h={"100%"} w="60px" bg={"var(--primary)"} paddingTop={"60px"} justifyContent={"space-between"} paddingInline={"4"} paddingBlock={"12"}>
            <Box w="40px" h="40px" bg="var(--first)" borderRadius={"10px"} alignItems={"center"} justifyContent={"center"} display={"flex"}>
                <Link to="/home"><FaHome fontSize={"28px"} color={"white"} /></Link>
            </Box>
            <Box onClick={() => setStateModalFlag(true)} w="40px" h="40px">
                <State state= {auth?.state} avatar = {auth?.avatar}/>
            </Box>
            {stateModalFlag && <StateModal
                isOpen={stateModalFlag}
                onClose={() => setStateModalFlag(false)}
            />}
        </VStack>
    )
}

export default SideBar;