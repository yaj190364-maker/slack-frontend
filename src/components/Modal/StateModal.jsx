import { Box, Button, Checkbox, Radio, Flex, Text, FormLabel, Input, Modal, ModalBody, ModalContent, ModalFooter, ModalHeader, ModalOverlay, Spinner, VStack } from "@chakra-ui/react";
import State from "../State";
import { useContext, useEffect, useMemo } from "react";
import { REQUEST, METHOD } from "../../constants/chat";
import { AuthContext } from "../../context/AuthProvider";
import { SocketContext } from "../../context/SocketProvider";
import { useNavigate } from "react-router-dom";

const StateModal = (props) => {
    const navigate = useNavigate();
    const { onClose } = props;
    const { auth } = useContext(AuthContext);
    const { socket } = useContext(SocketContext);
    const displayState = [
        { state: "offline" },
        { state: "online" },
        { state: "sleep" }
    ]
    const onState = (state) => {
        if (socket) {
            socket.emit(`${REQUEST.AUTH}_${METHOD.UPDATE}`, {state: state });
            onClose();
        }

    }

    return (
        <Modal {...props}>
            <ModalOverlay />
            <ModalContent position={"absolute"} left="50px" bottom="50px" w="200px" h="300px" bg={"var(--primary)"} >
                <ModalBody justifyContent={"center"} alignItems={"center"} display={"flex"}>
                    <VStack gap={4} align='stretch'>
                        {
                            displayState.map((v, index) => {
                                return <State displayText={v.state} avatar={auth.avatar} onclick={() => onState(v.state)} key={index} />
                            })
                        }
                        <Button cursor="pointer" bg={"#88888860"} onClick={() => { window.localStorage.removeItem("user_token"); navigate('/auth/signin') }}>Log out</Button>
                        <VStack gap={1} align='stretch'>
                        </VStack>
                    </VStack>
                </ModalBody>
            </ModalContent>
        </Modal>
    )
}

export default StateModal;
