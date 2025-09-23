import { Avatar, Box, Flex, HStack, VStack, Text } from "@chakra-ui/react";
import { useContext, useState } from "react";
import { FaEdit, FaRegTrashAlt, FaRegComment, FaRegFile } from "react-icons/fa";
import { BsFillPinAngleFill } from "react-icons/bs";
import { METHOD, REQUEST } from "../constants/chat";
import { SocketContext } from "../context/SocketProvider";
import ChannelEditModal from "./Modal/ChannelEditModal";
import useUser from "../api/useUsers";
import State from "./State";

const list = [
    {
      text:"Message",
      icon:<FaRegComment/>
    },
    {
      text:"Files",
      icon:<FaRegFile/>
    },
    {
      text:"Pinned",
      icon:<BsFillPinAngleFill />
    }
  ]

const ChannelHeader = ({ channel, showChannelEditModal, setShowChannelEditModal,order, setOrder,setChannels, ...props }) => {
  const {users} = useUser();
  const { socket } = useContext(SocketContext);
  
  return (
    <>
    <VStack w = "100%" boxShadow={"10px 10px 10px #88888832"}>
      <Flex paddingInline={4} paddingTop={4} justify='space-between' w = "100%">
        <HStack>
          <Text fontSize={"20px"}>
            # {channel.name}
            {console.log(channel.members)}
          </Text>
        </HStack>
        <Flex gap={2} key="1">
          <Flex>
            {channel.members.filter((_, index) => index < 2).map(member => (
              <Box ml={-2} key={member}>
                {console.log(users)}
                <State avatar = {users?.filter((user, idx)=>user._id === member)[0]?.avatar}/>
              </Box>
            ))}
          </Flex>
          {channel.members.length > 2 && (
            <Text>
              +{channel.members.length - 2}
            </Text>
          )}
        </Flex>

      </Flex>
      <HStack w="100%" {...props} gap="100px" h = "50px" paddingInline = {"4"}>
        {
          list.map((val,idx) => {
           return (<HStack h = "50px" borderBottom={order === idx && "2px solid black"} cursor = "pointer" 
           gap = "4px" onClick={() => setOrder(idx)} key = {idx}>
              {val.icon}
              <Text>{val.text}</Text>
            </HStack>)
          })
        }
      </HStack>
      </VStack>
      <ChannelEditModal
        key={channel._id}
        channel={channel}
        setChannels = {setChannels}
        isOpen={showChannelEditModal}
        onClose={() => setShowChannelEditModal(false)}
      />
    </>
  )
}

export default ChannelHeader;
