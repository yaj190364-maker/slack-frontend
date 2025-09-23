import { useContext } from "react";
import defaultAvatar from "../assets/ic128.png";
import { Box, HStack, Image, Text, VStack } from "@chakra-ui/react";
import { AuthContext } from "../context/AuthProvider";

const State = (props) => {
    const {auth} = useContext(AuthContext);
    const { state, avatar, onclick,displayText} = props
    let color = '';
    if(state == 'offline') color = "red";
    if(state == "online") color = 'green';
    if(state == 'sleep') color = "orange";
    
    if(displayText == 'offline') color = "red";
    if(displayText == "online") color = 'palegreen';
    if(displayText == 'sleep') color = "orange";
    
    
    return (
        <VStack>
            <HStack onClick={onclick} cursor={"pointer"} gap = "8px">
                <Box position={'relative'}>
                    <Image src={`http://localhost:5001/avatar/${avatar}`} w={"40px"} h={"40px"} borderRadius={"10px"}/>
                    <Box position={'absolute'} right={"0"} bottom={"0"} bg={`${color}`} w="10px" h="10px" borderRadius={"50%"}></Box>
                </Box>
                <Text color = "white">{displayText}</Text>
            </HStack>
        </VStack>
    )
}

export default State;