import { Box, Button, Checkbox,Text, Flex, FormLabel, Input, Modal, ModalBody, ModalContent, ModalFooter, ModalHeader, ModalOverlay, Spinner, VStack } from "@chakra-ui/react";
import { useContext, useEffect, useState } from "react";
import useUser from "../../api/useUsers";
import { METHOD, REQUEST, STATUS } from "../../constants/chat";
import { SocketContext } from "../../context/SocketProvider";
import toast from "../../utils/toast";
import State from "../State";
import { AuthContext } from "../../context/AuthProvider";

const CreateChannelModal = (props) => {
  const { onClose } = props;
  const { users } = useUser();
  const {auth} = useContext(AuthContext);
  const { socket } = useContext(SocketContext);
  const [channelName, setChannelName] = useState("");
  const [selectedUsers, setSelectedUsers] = useState({});
  const [isCreatingChannel, setIsCreatingChannel] = useState(false);



  const onSelectUser = (id) => {
    setSelectedUsers((prev) => {
      const users = { ...prev };
      if (users[id]) {
        delete users[id];
        return users;
      } else {
        users[id] = true;
        return users;
      }
    })
  }

  const handleCreateChannel = () => {
    if (!channelName.trim()) {
      toast.error('Please input channel name');
      return;
    }
    const members = [];

    for (const selectedUser in selectedUsers) {
      members.push(selectedUser);
    }
    socket.emit(`${REQUEST.CHANNEL}_${METHOD.CREATE}`, {
      name: channelName,
      members,
      isDms: false
    });
    setIsCreatingChannel(true);
    onClose();
  }

  const onCreateChannel = (status, data) => {
    if (status == STATUS.SUCCESS) {
      setIsCreatingChannel(false);
    } else if (status == STATUS.FAILED) {
      setIsCreatingChannel(false);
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
    setSelectedUsers({});
  }, [props.showCreateChannelModal])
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
              <Input
                size='sm'
                onChange={(e) => setChannelName(e.target.value)}
              />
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
                  onClick={() => onSelectUser(user._id)}
                  display={user._id === auth._id ? "none" : "flex"}
                >
                  <Checkbox isChecked={selectedUsers[user._id]} />
                  <State state = {user.state} avatar = {user.avatar}/>
                  <Text>{user.username}</Text>
                </Flex>
              ))}
            </VStack>
          </VStack>
        </ModalBody>
        <ModalFooter>
          <Button size='sm' isDisabled={isCreatingChannel} onClick={handleCreateChannel}>
            {isCreatingChannel ? <Spinner size="sm" /> : <>Create</>}
          </Button>
        </ModalFooter>
      </ModalContent>
    </Modal>
  )
}

export default CreateChannelModal;
