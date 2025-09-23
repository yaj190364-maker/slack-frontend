import { Button, CloseButton, Flex, HStack, Spinner, Text, VStack, Box, Image } from "@chakra-ui/react";
import { useContext, useEffect, useMemo, useState } from "react";
// import { FaBell, FaHome, FaUser } from "react-icons/fa";
import { useLocation, useNavigate } from "react-router-dom";
import ChannelHeader from "../../components/ChannelHeader";
import CreateChannelModal from "../../components/Modal/CreateChannelModal";
import Messages from "../../components/Message/Messages";
import { METHOD, REQUEST, STATUS } from "../../constants/chat";
import { SocketContext } from "../../context/SocketProvider";
import { FaAngleDown, FaCaretDown, FaEdit, FaMailBulk, FaPlus, FaRegComment, FaRegFile, FaRegTrashAlt } from "react-icons/fa";
import { toast } from "react-toastify"
import ChannelEditModal from "../../components/Modal/ChannelEditModal";
import CreateDmModal from "../../components/Modal/CreateDmModal";
import Pinned from "../../components/Pinned";
import { AuthContext } from "../../context/AuthProvider";
import useUser from "../../api/useUsers";
import State from "../../components/State";

const Home = () => {
  const navigate = useNavigate();
  const { auth, setAuth } = useContext(AuthContext);
  // const { users } = useUser();
  const location = useLocation();
  const { socket } = useContext(SocketContext);
  const [channelId, setChannelId] = useState();
  const [messageId, setMessageId] = useState();
  const [channels, setChannels] = useState([]);
  const [showCreateChannelModal, setShowCreateChannelModal] = useState(false);
  const [showChannelEditModal, setShowChannelEditModal] = useState(false);
  const [showCreateDmModal, setShowCreateDmModal] = useState(false);
  const [order, setOrder] = useState(0);


  const [users, setUsers] = useState([{}]);

  useEffect(() => {
    if(socket) {
      socket.emit(`${REQUEST.AUTH}_${METHOD.READ}`);
      socket.on(`${REQUEST.AUTH}_${METHOD.UPDATE}`, (status, data) => {
        if(status === STATUS.ON) {
          // console.log("1111111",data);
          setUsers(data);
        }
        
      })
      
      socket.on(`${REQUEST.AUTH}_${METHOD.READ}`, (status, data) => {
        if(status === STATUS.ON){
          // console.log(1111);
        setUsers(data);

        }
      })

      return () => {
        socket.removeListener(`${REQUEST.AUTH}_${METHOD.UPDATE}`);
        socket.removeListener(`${REQUEST.AUTH}_${METHOD.READ}`);
      }
    }
    }, [socket]);

  const channel = useMemo(
    () => {
      const channel = channels.find(channel => channel._id === channelId);
      // console.log(11111, channelId);
      if (!channel && channels.length > 0) {
        navigate(`/home/?channel=${channels[0]._id}`)
      }
      return channel;
    },
    // react-hooks/exhaustive-deps
    [channels, channelId, navigate]
  );

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    setChannelId(params.get('channel'));
    setMessageId(params.get('message'));
  }, [location]);

  const onCreateChannel = (status, data) => {
    if (status === STATUS.ON) {
      // console.log("create----------------------", data);
      setChannels(prev => [...prev, data]);
      !data.isDms && toast.success("Channel Creating Success");
      data.isDms && toast.success("DM Creating Success");
    }
  }

  const onReadChannels = (status, data) => {
    if (status === STATUS.ON) {
      // console.log("read----------------------", data);
      setChannels(data);

    }
  }

  const onUpdateChannel = (status, data) => {
    if (status === STATUS.ON) {
      // console.log(data, "+++++++++++++++++++++++++++++++++++++")
      setChannels((prev) => prev.map(channel => channel._id === data._id ? data : channel));
      toast.success("Channel Updating Success");
    }
    // console.log(22222222);
  }

  const onDeleteChannel = (status, data) => {
    if (status === STATUS.ON) {
      setChannels((prev) => prev.filter(channel => channel._id !== data.id));
      toast.success("Deleting Success");
    }
  }
  // const onUpdateState = (status, data) => {
  //   if (status === STATUS.ON) {
  //     console.log(111111);
  //     // setAuth(data);
  //   }
  // }
  useEffect(() => {
    if (socket) {
      // console.log('--------------------------------------------')
      socket.emit(`${REQUEST.CHANNEL}_${METHOD.READ}`);
      socket.on(`${REQUEST.CHANNEL}_${METHOD.CREATE}`, onCreateChannel);
      socket.on(`${REQUEST.CHANNEL}_${METHOD.READ}`, onReadChannels);
      socket.on(`${REQUEST.CHANNEL}_${METHOD.UPDATE}`, onUpdateChannel);
      socket.on(`${REQUEST.CHANNEL}_${METHOD.DELETE}`, onDeleteChannel);
      socket.on(`${REQUEST.AUTH}_${METHOD.UPDATE}`, (status, data) => {
        if (status === STATUS.SUCCESS) {
          setAuth(data);
        }
      });

      return () => {
        socket.removeListener(`${REQUEST.CHANNEL}_${METHOD.CREATE}`, onCreateChannel);
        socket.removeListener(`${REQUEST.CHANNEL}_${METHOD.READ}`, onReadChannels);
        socket.removeListener(`${REQUEST.CHANNEL}_${METHOD.UPDATE}`, onUpdateChannel);
        socket.removeListener(`${REQUEST.CHANNEL}_${METHOD.DELETE}`, onDeleteChannel);
        socket.removeListener(`${REQUEST.AUTH}_${METHOD.UPDATE}`)
      }
    }
  }, [socket]);







  const handleDeleteChannel = () => {
    socket.emit(`${REQUEST.CHANNEL}_${METHOD.DELETE}`, { id: channel._id });
  }

  return (
    <>
      <Flex h={"100%"} w="100%" direction='column'>
        <Flex flex='1 1 0' templatecolumns='repeat(5, minmax(0, 1fr))'>
          <VStack
            w={{ base: '240px', lg: '320px' }}
            p={4}
            align='stretch'
            gap={"24px"}
            bg='rgb(80, 30, 80)'
            overflowY='auto'
          >
            <HStack w="100%" color="white" fontWeight={"900"} gap="12px">
              <Text>dogstarcoin</Text>
              <FaAngleDown />
            </HStack>
            <VStack>
              <HStack w="100%" color="white" fontWeight={"600"} gap="8px" >
                <FaCaretDown />
                <Text>Channel</Text>
              </HStack>
              {channels.map(channel => (
                <Flex
                  w="100%"
                  key={channel._id}
                  p={1}
                  justify='space-between'
                  align='center'
                  rounded={4}
                  cursor='pointer'
                  _hover={{ bg: '#fff2' }}
                  {...(channelId === channel._id && { bg: '#0002' })}
                  onClick={() => navigate(`/home/?channel=${channel._id}`)}
                  display={channel.isDms ? "none" : "flex"}
                >
                  <HStack gap="8px">
                    <Text color="white">#</Text>
                    <Text fontSize="sm" color="white">
                      {channel.name}
                    </Text>
                  </HStack>
                  <HStack gap='8px' display={auth._id === channel.creator ? "flex" : "none"}>

                    <Box cursor='pointer' onClick={() => setShowChannelEditModal(true)}>
                      <FaEdit color="white" />
                    </Box>
                    <Box cursor='pointer' onClick={handleDeleteChannel} >
                      <FaRegTrashAlt color="red" />
                    </Box>
                  </HStack>
                </Flex>
              ))}
              <HStack w={"100%"} gap="12px" color="white">
                <FaPlus bg="var(--first)" />
                <Text cursor={"pointer"} onClick={() => setShowCreateChannelModal(true)}>
                  Create channel
                </Text>
              </HStack>
            </VStack>

            <VStack>
              <HStack w="100%" color="white" fontWeight={"600"} gap="8px" >
                <FaCaretDown />
                <Text>Direct Message</Text>
              </HStack>
              {channels.map(channel => {
                let state, avatar;
                if (auth._id === channel.members[0]) {

                  state = users.filter(user => user._id === channel.members[1])[0]?.state;
                  avatar = users.filter(user => user._id === channel.members[1])[0]?.avatar;

                }
                else {

                  state = users.filter(user => user._id === channel.members[0])[0]?.state;
                  avatar = users.filter(user => user._id === channel.members[0])[0]?.avatar;

                }
                return (

                  <Flex
                    w="100%"
                    key={channel._id}
                    p={1}
                    justify='space-between'
                    align='center'
                    rounded={4}
                    cursor='pointer'
                    _hover={{ bg: '#fff2' }}
                    {...(channelId === channel._id && { bg: '#fff2' })}
                    onClick={() => navigate(`/home/?channel=${channel._id}`)}
                    display={channel.isDms ? "flex" : "none"}
                  >
                    <HStack gap="8px">
                      <State avatar={avatar} state={state} />
                      <Text fontSize="sm" color="white">
                        {channel.name}
                      </Text>
                    </HStack>
                    <HStack gap='8px'>
                      <Box cursor='pointer' onClick={handleDeleteChannel} display={auth._id === channel.creator ? "flex" : "none"}>
                        <FaRegTrashAlt color="red" />
                      </Box>
                    </HStack>
                  </Flex>
                )
              })}
              <HStack w={"100%"} gap="12px" color="white">
                <FaPlus bg="var(--first)" />
                <Text cursor={"pointer"} onClick={() => setShowCreateDmModal(true)}>
                  Invite People
                </Text>
              </HStack>
            </VStack>
          </VStack>
          {channel ? (
            <VStack flexGrow={1} align="stretch">
              <ChannelHeader
                setOrder={setOrder}
                order={order}
                borderBottom='1px solid #ccc'
                channel={channel}
                showChannelEditModal={showChannelEditModal}
                setShowChannelEditModal={setShowChannelEditModal}
                setChannels={setChannels}
              />
              {console.log(order)}

              <HStack flex='1 1 0' >
                <Messages
                  channel={channel}
                  flexGrow={1}
                  h='full'
                  channelId={channelId}
                  messageId={null}
                  isDms={channel.isDms}
                  order = {order}
                  display={order !== 2 ? "flex" : "none"}
                />
                {messageId && (
                  <VStack w={{ base: '50%', lg: '35%' }} h='full' align='stretch' borderLeft='1px solid #ccc'>
                    <HStack px={4} justify='space-between'>
                      <Text>
                        Thread
                      </Text>
                      <CloseButton
                        onClick={() => navigate(`/home/?channel=${channelId}`)}
                      />
                    </HStack>
                    <Messages
                      h='full'
                      channelId={channelId}
                      messageId={messageId}
                    />
                  </VStack>
                )}
              </HStack>

              <HStack h="100%" display={order !== 2 && "none"}>
                <Pinned
                  flexGrow={1}
                  h='full'
                  channelId={channelId}
                  messageId={null}
                  isDms={channel.isDms}
                />
              </HStack>

            </VStack>
          ) : (
            <Flex flexGrow={1} h='full' direction='column' justify='center' align='center' gap={2}>
              <VStack>
                <Spinner />
                <Text fontSize="sm">
                  Loading...
                </Text>
              </VStack>
            </Flex>
          )}
        </Flex>
      </Flex>
      <CreateChannelModal
        showCreateChannelModal={showCreateChannelModal}
        isOpen={showCreateChannelModal}
        onClose={() => setShowCreateChannelModal(false)}
        setChannels={setChannels}
      />
      <CreateDmModal
        showCreateDmModal={showCreateDmModal}
        isOpen={showCreateDmModal}
        onClose={() => setShowCreateDmModal(false)}
      />
    </>
  );
};

export default Home;
