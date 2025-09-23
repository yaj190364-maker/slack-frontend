import { Avatar, Badge, Box, Flex, Grid, HStack, Image, Popover, PopoverContent, PopoverTrigger, Text, Textarea, VStack } from "@chakra-ui/react";
import { useContext, useMemo, useState } from "react";
import { FaEdit, FaRegCommentDots, FaRegSmile,FaDownload, FaRegTrashAlt } from "react-icons/fa";
import { Link, useNavigate } from "react-router-dom";
import useUser from "../../api/useUsers";
import { METHOD, REQUEST, STATUS } from "../../constants/chat";
import { SocketContext } from "../../context/SocketProvider";
import { formatDate, formatTime } from "../../utils";
import Emoticon from "../Emoticon/Emoticon";
import Emoticons from "../Emoticon/Emoticons";
import SendMessage from "./SendMessage";
import { BsFillPinAngleFill, BsFillPinFill} from "react-icons/bs";
import { toast } from "react-toastify";
import State from "../State";
import { useEffect } from "react";


const Message = ({ showDate, channelId, messageId, message, isDms }) => {
  const navigate = useNavigate();
  const { socket } = useContext(SocketContext);
  const [isEditing, setIsEditing] = useState(false);
  const [users, setUsers] = useState([{}]);
  const [pinnedflag, setPinnedflag] = useState(0);

  useEffect(() => {
    if(socket) {
      socket.emit(`${REQUEST.AUTH}_${METHOD.READ}`);
      socket.on(`${REQUEST.AUTH}_${METHOD.UPDATE}`, (status, data) => {
        if(status === STATUS.ON) {
          setUsers(data);
        }
        
      })
      
      socket.on(`${REQUEST.AUTH}_${METHOD.READ}`, (status, data) => {
        if(status === STATUS.ON){
        setUsers(data);

        }
      })

      return () => {
        socket.removeListener(`${REQUEST.AUTH}_${METHOD.UPDATE}`);
        socket.removeListener(`${REQUEST.AUTH}_${METHOD.READ}`);
      }
    }
      setPinnedflag(1);
    }, [socket]);


  const sender = useMemo(() => users.filter(user => user._id === message.sender), [users, message]);
  const emoticons = useMemo(() => {
    return message.emoticons.reduce((prev, emoticon) => {
      const group = prev.some(prev => prev.code === emoticon.code);
      if (!group) {
        return [...prev, { code: emoticon.code, users: [emoticon.creator] }];
      }
      return prev.map(group => {
        if (group.code === emoticon.code) {
          return {
            code: emoticon.code,
            users: [...group.users, emoticon.creator],
          }
        }
        return group;
      });
    }, []);
  }, [message]);

  const handleDelete = () => {
    socket.emit(`${REQUEST.MESSAGE}_${METHOD.DELETE}`, { id: message._id });
  }

  const handlePinned = () => {
    setPinnedflag(!pinnedflag);
    message.isPined === false ? 
      socket.emit(
        `${REQUEST.MESSAGE}_${METHOD.UPDATEPINNED}`,
        {
          _id: message._id,
          isPined: true
        }
      ) 
      :
      socket.emit(
        `${REQUEST.MESSAGE}_${METHOD.UPDATEPINNED}`,
        {
          _id: message._id,
          isPined: false
        }
      );
  }
  const handleEmoticon = (id) => {
    socket.emit(REQUEST.EMOTICON, {
      messageId: message._id,
      emoticonId: id,
    });
  }

  return (
    <>
      {showDate && (
        <Flex justify='center' borderBottom='1px solid #ddd'>
          <Badge mb={-2} variant="outline" bg='white' >
            {formatDate(message.createdAt)}
          </Badge>
        </Flex>
      )}
      <Popover placement="top">
        <PopoverTrigger>
          <Flex key={message._id} p={2} gap={4}>
            {/* {console.log(users)} */}
            <State state = {users?.filter(user => user._id === message.sender)[0]?.state} avatar = {users?.filter(user => user._id === message.sender)[0]?.avatar}/>
            <VStack flexGrow={1} align='stretch' bg = "#88888840" borderRadius={"10px"}>
              <Flex direction='column' gap = "4px" paddingInline={"4px"}>
                <Flex gap={4}>
                  <Text fontWeight='bold' fontSize='sm'>
                    {users?.filter(user => user._id === message.sender)[0]?.username}
                  </Text>
                  <Text fontSize="sm">
                    {formatTime(message.createdAt)}
                  </Text>
                </Flex>
                <VStack gap={4} flexWrap={"wrap"}>
                  {console.log(message.uploadfiles)}
                  {Array.isArray(message.uploadfiles) && message.uploadfiles.length !== 0 && message.uploadfiles.map((file, idx) => {
                    return (
                      <Flex justifyItems={"center"} alignItems={"center"} gap={2}  px={1} rounded={4} fontSize={12} key={idx}>
                        <Image w = "100px" h = "100px" src = {`http://localhost:5001/file/${file.storedName}`} borderRadius={"10px"}/>
                        {/* <Text> {`${file.originalName}`}</Text> */}
                        <a href={`${process.env.REACT_APP_BASE_URL}/file/download/${file._id}`} ><FaDownload cursor={'pointer'} /></a>
                      </Flex>
                    )
                  })}
                </VStack>
                <HStack>
                {message.mention.length && message.mention.map((mentionUser, idx) => {
                  return (
                    <Text bg={'#a9ece1ff'} px={1} rounded={4} fontSize={12} key={idx}>
                      {"@" +" " +mentionUser.username}
                    </Text>
                  )
                })}
              </HStack>
                {isEditing ? (
                  <SendMessage
                    isEditing
                    value={message.message}
                    messageId={message._id}
                    onClose={() => setIsEditing(false)}
                  />
                ) : (
                  <Text fontSize="sm" overflow={"hidden"}>
                    {message.message}
                  </Text>
                )}
                {message.childCount > 0 && (
                  
                  <Link
                    to={`/home/?channel=${channelId}&message=${message._id}`}
                  >
                    <Text
                      fontSize="sm"
                      color='blue.400'
                      _hover={{ textDecoration: 'underline' }}
                    >
                      {message.childCount} replies
                    </Text>
                  </Link>
                )}


                {/* emoticon show@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@ */}


                <HStack>
                  {emoticons.map((emoticon, index) => (
                    <Box key={index} cursor='pointer'
                      onClick={() => handleEmoticon(emoticon.code)}
                    >
                      <Flex align='center' gap={0.5}>
                        <Emoticon id={emoticon.code} />
                        <Text fontSize='xs' color='gray.600'>
                          {emoticon.users.length}
                        </Text>
                      </Flex>
                    </Box>
                  ))}
                </HStack>
              </Flex>
            </VStack>
          </Flex>
        </PopoverTrigger >
        <PopoverContent w='unset'>
          <HStack p={2} gap={2}>
            <Popover>
              <PopoverTrigger>
                <Box cursor='pointer'>
                  <FaRegSmile />
                </Box>
              </PopoverTrigger>
              <PopoverContent w='unset' p={2}>
                <Grid gap={1} w="300px" h="200px" display={"flex"} flexWrap={"wrap"}>
                  <Emoticons onSelect={handleEmoticon} />
                </Grid>
              </PopoverContent>
            </Popover>
            {!message.isPined && messageId == null && (
              <Box cursor='pointer' onClick={() => navigate(`/home/?channel=${channelId}&message=${message._id}`)} display={isDms ? "none" : "flex"}>
                <FaRegCommentDots />
              </Box>
            )}
            <Box cursor='pointer' onClick={() => setIsEditing(true)} >
              <FaEdit />
            </Box>
            <Box cursor='pointer' onClick={handleDelete} >
              <FaRegTrashAlt color="red" />
            </Box>
            <Box cursor="pointer" onClick={handlePinned}>
              {pinnedflag? <BsFillPinAngleFill />:<BsFillPinFill />}
            </Box>
          </HStack>
        </PopoverContent>
      </Popover >
    </>
  )
}

export default Message;
