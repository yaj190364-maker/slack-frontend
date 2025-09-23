import TopBar from "../components/layout_component/TopBar";
import SideBar from "../components/layout_component/SideBar";
import { HStack, VStack,Text } from "@chakra-ui/react";
import { Outlet } from "react-router-dom";

const BinLayout = () => {
    

    return (
        <>
        <HStack w = {"full"} h = {"100vh"} gap = "0" position={"relative"} overflow={"hidden"}>
            <HStack h = {"100%"} position={"absolute"} left={"0"} top={"0"}>
                <SideBar/>
            </HStack>
            
            <VStack w = {"100%"} h ={"100%"} gap = "0">
                <TopBar/>
                <HStack paddingLeft={"60px"} w = {"100%"} h = "100%"gap = "0">
                    <Outlet/>
                </HStack>
            </VStack>
        </HStack>
        </>
    )
}

export default BinLayout;