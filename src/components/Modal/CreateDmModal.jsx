import { Box, Button, Checkbox, Text,Radio, Flex, FormLabel, Input, Modal, ModalBody, ModalContent, ModalFooter, ModalHeader, ModalOverlay, Spinner, VStack } from "@chakra-ui/react";
import { useContext, useEffect, useState } from "react";
import useUser from "../../api/useUsers";
import { METHOD, REQUEST, STATUS } from "../../constants/chat";
import { SocketContext } from "../../context/SocketProvider";
import toast from "../../utils/toast";
import { AuthContext } from "../../context/AuthProvider";
import State from "../State";

const CreateDmModal = (props) => {
  const { onClose } = props;
  const { users } = useUser();
  const {auth} = useContext(AuthContext);
  const { socket } = useContext(SocketContext);
  // const [dmName, setDmName] = useState("");
  const [selectedUser, setSelectedUser] = useState("");
  const [isCreatingDm, setIsCreatingDm] = useState(false);
  // console.log(users);



  //   const onSelectUser = (id) => {
  //     setSelectedUsers((prev) => {
  //       const users = { ...prev };
  //       if (users[id]) {
  //         delete users[id];
  //         return users;
  //       } else {
  //         users[id] = true;
  //         return users;
  //       }
  //     })
  //   }

  const handleCreateChannel = () => {
    const members = [];

    members.push(selectedUser);

    socket.emit(`${REQUEST.CHANNEL}_${METHOD.CREATE}`, {
      name: users.filter(v => selectedUser === v._id)[0].username,
      members,
      isDms: true
    });
    setIsCreatingDm(true);
    onClose();
  }

  const onCreateChannel = (status, data) => {
    if (status == STATUS.SUCCESS) {
      setIsCreatingDm(false);
    } else if (status == STATUS.FAILED) {
      setIsCreatingDm(false);
      toast.error(data);
    }
  }

  useEffect(() => {
    if (socket) {
      socket.on(`${REQUEST.CHANNEL}_${METHOD.CREATE}`, onCreateChannel);
      return () => {
        socket.removeListener(`${REQUEST.CHANNEL}_${METHOD.CREATE}`, onCreateChannel);
      }
    }
  }, [socket]);
  useEffect(() => {
    setSelectedUser({});
  }, [props.showCreateDmModal])
  return (
    <Modal {...props}>
      <ModalOverlay />
      <ModalContent>
        <ModalHeader>
          Create channel
        </ModalHeader>
        <ModalBody>
          <VStack gap={4} align='stretch'>
            <Box>
              <FormLabel>
                Channel name
              </FormLabel>

            </Box>
            <VStack gap={1} align='stretch'>
              {users.map(user => (
                <Flex
                  key={user._id}
                  p={1}
                  gap={2}
                  rounded={4}
                  cursor='pointer'
                  _hover={{ bg: '#0001' }}
                  onClick={() => setSelectedUser(user._id)}
                  display={user._id === auth._id ?"none":"flex"}
                >
                  <Radio isChecked={selectedUser === user._id ? true : false} />
                  <State state = {user.state} avatar = {user.avatar}/>
                  <Text>{user.username}</Text>
                </Flex>
              ))}
            </VStack>
          </VStack>
        </ModalBody>
        <ModalFooter>
          <Button size='sm' isDisabled={isCreatingDm} onClick={handleCreateChannel}>
            {isCreatingDm ? <Spinner size="sm" /> : <>Create</>}
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  )
}

export default CreateDmModal;
