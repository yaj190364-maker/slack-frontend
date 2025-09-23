import { Box, Text, VStack } from "@chakra-ui/react";
import { useContext, useEffect, useMemo, useRef, useState } from "react";
import useUser from "../../api/useUsers";
import Message from "./Message";
import SendMessage from "./SendMessage";
import { METHOD, REQUEST, STATUS } from "../../constants/chat";
import { SocketContext } from "../../context/SocketProvider";
import { formatDate } from "../../utils";
import { AuthContext } from "../../context/AuthProvider";
import { toast } from "react-toastify";


const Messages = ({ order, channel, channelId, messageId, isDms, ...props }) => {
  const {auth} = useContext(AuthContext);
  const { socket } = useContext(SocketContext);
  const { users } = useUser();
  const ref = useRef();
  const [isBottom, setIsBottom] = useState(true);
  const [messages, setMessages] = useState([]);
  const timerRef = useRef({});
  const [typingList, setTypingList] = useState([]);
  const handleScroll = (e) => {
    setIsBottom(e.target.scrollTop + e.target.clientHeight >= e.target.scrollHeight - 10);
  }

  useEffect(() => {
    console.log(order);
    if(order === 1) {
      let temp = messages.filter((messageItem) => {
        return Array.isArray(messageItem.uploadfiles) && messageItem.uploadfiles.length > 0;
      })
      console.log(temp);
      setMessages(temp)
    }
    if(order === 0) {
      socket.on(`${REQUEST.MESSAGE}_${METHOD.READ}`, onReadMessages);
      socket.on(REQUEST.TYPING, onTyping);
      if (channelId) {
        socket.emit(
          `${REQUEST.MESSAGE}_${METHOD.READ}`,
          {
            channel: channelId,
            parent: messageId,
          }
        );
      }
    }
  },[order, socket])
  useEffect(() => {
    if (isBottom) {
      ref.current.scrollTop = ref.current.scrollHeight;
    }
    //eslint-disable-next-line
  }, [messages]);

  const onCreateMessage = (status, data) => {
    // console.log(data.mention);
    if (data.mention.some((mentionUser) => mentionUser._id === auth._id)) {
      toast.success('You mentioned!');
    }
    if (status === STATUS.ON) {
      if (data.channel === channelId && data.parent === messageId) {
        setMessages(prev => [...prev, data]);
      }
    }
  }

  const onReadMessages = (status, data) => {
    if (status === STATUS.ON) {
      if (data.channel === channelId && data.parent === messageId) {
        setMessages(data.messages);
      }
    }
  }

  const onUpdateMessage = (status, data) => {
    if (status === STATUS.ON) {
      setMessages((prev) => prev.map(message => message._id === data._id ? data : message));
    }
  }

  const onUpdatePinned = (status, data) => {
    if(status === STATUS.SUCCESS) {
      setMessages((prev) => prev.map(message => message._id === data._id ? data : message));
    }
  }

  const onDeleteMessage = (status, data) => {
    if (status === STATUS.ON) {
      setMessages((prev) => prev.filter(message => message._id !== data.id));
    }
  }

  const onTyping = (status, data) => {
    if (data.channelId === channelId && data.messageId === messageId) {
      const removeUser = () => {
        setTypingList(prev => prev.filter(user => user !== data.user));
      }
      setTypingList((prev) => {
        if (prev.some(user => user === data.user)) {
          clearTimeout(timerRef.current[data.user]);
          timerRef.current[data.user] = setTimeout(removeUser, 4000);
          return prev;
        }
        timerRef.current[data.user] = setTimeout(removeUser, 4000);
        return [...prev, data.user];
      });
    }
  }

  useEffect(() => {
    socket.on(`${REQUEST.MESSAGE}_${METHOD.UPDATE}`, onUpdateMessage);
    socket.on(`${REQUEST.MESSAGE}_${METHOD.DELETE}`, onDeleteMessage);
    socket.on(`${REQUEST.MESSAGE}_${METHOD.UPDATEPINNED}`, onUpdatePinned);

    return () => {
      socket.removeListener(`${REQUEST.MESSAGE}_${METHOD.UPDATE}`, onUpdateMessage);
      socket.removeListener(`${REQUEST.MESSAGE}_${METHOD.DELETE}`, onDeleteMessage);
      socket.removeListener(`${REQUEST.MESSAGE}_${METHOD.UPDATEPINNED}`, onUpdatePinned)
    }
    // eslint-disable-next-line
  }, []);

  useEffect(() => {
    if(socket) {
      socket.on(`${REQUEST.MESSAGE}_${METHOD.CREATE}`, onCreateMessage);
    socket.on(`${REQUEST.MESSAGE}_${METHOD.READ}`, onReadMessages);
    socket.on(REQUEST.TYPING, onTyping);
    if (channelId) {
      socket.emit(
        `${REQUEST.MESSAGE}_${METHOD.READ}`,
        {
          channel: channelId,
          parent: messageId,
        }
      );
    }
    return () => {
      socket.removeListener(`${REQUEST.MESSAGE}_${METHOD.CREATE}`, onCreateMessage);
      socket.removeListener(`${REQUEST.MESSAGE}_${METHOD.READ}`, onReadMessages);
      socket.removeListener(REQUEST.TYPING, onTyping);
    }
    }
    
    // eslint-disable-next-line
  }, [socket, channelId, messageId]);

  return (
    <VStack align='stretch' {...props} position={"relative"}>
      <VStack
        ref={ref}
        onScroll={handleScroll}
        flex='1 1 0'
        h='full'
        p={4}
        align='stretch'
        overflowY='auto'
      >
        {messages.map((message, index) => (
          <Message
            showDate={index > 0 && formatDate(messages[index - 1].createdAt) !== formatDate(message.createdAt)}
            key={message._id}
            channelId={channelId}
            messageId={messageId}
            message={message}
            isDms = {isDms}
          />
        ))}
      </VStack>
      <Box h={3} px={4}>
        {typingList.length > 0 && (
          <Text fontSize="sm">
            {typingList.map(userId => {
              const user = users.find(user => user._id === userId);
              return user?.username;
            }).join(', ')}
            {" "}is typing...
          </Text>
        )}
      </Box>
      <SendMessage channel = {channel} channelId={channelId} messageId={messageId} isDms = {isDms}/>
    </VStack>
  )
}

export default Messages;
