import { Box, Text, VStack } from "@chakra-ui/react";
import { useContext, useEffect, useRef, useState } from "react";
import useUser from "../api/useUsers";
import Message from "./Message/Message";
import SendMessage from "./Message/SendMessage";
import { METHOD, REQUEST, STATUS } from "../constants/chat";
import { SocketContext } from "../context/SocketProvider";
import { formatDate } from "../utils";
import { AuthContext } from "../context/AuthProvider";

const Pinned = ({ channelId, messageId, isDms, ...props }) => {


  const { socket } = useContext(SocketContext);
  const [messages, setMessages] = useState([]);


  // const [isBottom, setIsBottom] = useState(true);
  // const ref = useRef();
  
  // const handleScroll = (e) => {
  //   setIsBottom(e.target.scrollTop + e.target.clientHeight >= e.target.scrollHeight - 10);
  // }

  // useEffect(() => {
  //   if (isBottom) {
  //     ref.current.scrollTop = ref.current.scrollHeight;
  //   }
  //   //eslint-disable-next-line
  // }, [messages]);

  const onCreateMessage = (status, data) => {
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
      // console.log(data);
      setMessages((prev) => prev.map(message => message._id === data._id ? data : message));
    }
  }

  const onDeleteMessage = (status, data) => {
    if (status === STATUS.ON) {
      setMessages((prev) => prev.filter(message => message._id !== data.id));
    }
  }

  

  useEffect(() => {
    if(socket) {
      
    socket.on(`${REQUEST.MESSAGE}_${METHOD.UPDATE}`, onUpdateMessage);
    socket.on(`${REQUEST.MESSAGE}_${METHOD.DELETE}`, onDeleteMessage);
    socket.on(`${REQUEST.MESSAGE}_${METHOD.UPDATEPINNED}`, onUpdatePinned);

    return () => {
      socket.removeListener(`${REQUEST.MESSAGE}_${METHOD.UPDATE}`, onUpdateMessage);
      socket.removeListener(`${REQUEST.MESSAGE}_${METHOD.DELETE}`, onDeleteMessage);
      socket.removeListener(`${REQUEST.MESSAGE}_${METHOD.UPDATEPINNED}`, onUpdatePinned)
    }
    }
    // eslint-disable-next-line
  }, [socket]);

  useEffect(() => {
    if(socket) {
      socket.on(`${REQUEST.MESSAGE}_${METHOD.CREATE}`, onCreateMessage);
    socket.on(`${REQUEST.MESSAGE}_${METHOD.READ}`, onReadMessages);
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
    }
    }
    
    // eslint-disable-next-line
  }, [socket, channelId, messageId]);

  return (
    <VStack align='stretch' {...props}>
      <VStack
        // ref={ref}
        // onScroll={handleScroll}
        flex='1 1 0'
        h='full'
        p={4}
        align='stretch'
        overflowY='auto'
      >
        {messages.map((message, index) => 
          {
            return message.isPined && <Message
            showDate={index > 0 && formatDate(messages[index - 1].createdAt) !== formatDate(message.createdAt)}
            key={message._id}
            channelId={channelId}
            messageId={messageId}
            message={message}
            isDms={isDms}
          />}
        )}
      </VStack>
      
    </VStack>
  )
}

export default Pinned;
