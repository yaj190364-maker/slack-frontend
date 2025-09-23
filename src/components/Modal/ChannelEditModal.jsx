import { Box, Button, Checkbox, Flex, Text, FormLabel, HStack, Input, Modal, ModalBody, ModalContent, ModalFooter, ModalHeader, ModalOverlay, Spinner, VStack } from "@chakra-ui/react";
import { useContext, useEffect, useState } from "react";
import useUser from "../../api/useUsers";
import { METHOD, REQUEST, STATUS } from "../../constants/chat";
import { SocketContext } from "../../context/SocketProvider";
import toast from "../../utils/toast";
import State from "../State";
import { AuthContext } from "../../context/AuthProvider";

const ChannelEditModal = ({ channel, onClose, setChannels, ...props }) => {
  const { users } = useUser();
  const { socket } = useContext(SocketContext);
  const { auth } = useContext(AuthContext);
  const [channelName, setChannelName] = useState(channel.name);
  const [selectedUsers, setSelectedUsers] = useState(channel.members.reduce((prev, user) => {
    if (typeof (user) === "string") prev[user] = true;
    else prev[user._id] = true;
    return prev;
  }, {}));
  // const [isEditingChannel, setIsEditingChannel] = useState(false);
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
  const handleEditChannel = () => {
    if (!channelName.trim()) {
      toast.error('Please input channel name');
      return;
    }
    const members = [];
    for (const selectedUser in selectedUsers) {
      members.push(selectedUser);
    }
    // setIsEditingChannel(true);

    socket.emit(`${REQUEST.CHANNEL}_${METHOD.UPDATE}`, {
      id: channel._id,
      channel: {
        name: channelName,
        members,
      }
    });
  }

  const onEditChannel = (status, data) => {
    if (status == STATUS.SUCCESS) {
      // setIsEditingChannel(false);
      setChannels((prev) => prev.map(channel => channel._id === data._id ? data : channel));
      onClose?.();
    } else if (status == STATUS.FAILED) {
      // setIsEditingChannel(false);
      toast.error(data);
    }
  }

  useEffect(() => {
    if (socket) {
      socket.on(`${REQUEST.CHANNEL}_${METHOD.UPDATE}`, onEditChannel);
      return () => {
        socket.removeListener(`${REQUEST.CHANNEL}_${METHOD.UPDATE}`, onEditChannel);
      }
    }
  }, [channel, socket]);

  return (
    <Modal onClose={onClose} {...props}>
      <ModalOverlay />
      <ModalContent>
        <ModalHeader>
          Edit channel
        </ModalHeader>
        <ModalBody>
          <VStack gap={4} align='stretch'>
            <Box>
              <FormLabel>
                Channel name
              </FormLabel>
              <Input
                size='sm'
                value={channelName}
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
                  <State state={user.state} avatar={user.avatar} />
                  <Text>{user.username}</Text>
                </Flex>
              ))}
            </VStack>
          </VStack>
        </ModalBody>
        <ModalFooter>
          <HStack>
            <Button
              size='sm'
              // isDisabled={isEditingChannel}
              onClick={handleEditChannel}
            >
              {/* {isEditingChannel ? <Spinner size="sm" /> : <>Update</>} */}
              <>Update</>
            </Button>
          </HStack>
        </ModalFooter>
      </ModalContent>
    </Modal>
  )
}

export default ChannelEditModal;
