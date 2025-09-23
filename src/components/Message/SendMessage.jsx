import { HStack, Button, Flex, Textarea, VStack, Text, Icon, Progress, CloseButton, Input } from "@chakra-ui/react";
import { useContext, useEffect, useRef, useState } from "react";
import { FaPaperPlane } from "react-icons/fa";
import { METHOD, REQUEST } from "../../constants/chat";
import { SocketContext } from "../../context/SocketProvider";
import { toast } from "react-toastify";
import { AuthContext } from "../../context/AuthProvider";
import useUser from "../../api/useUsers";
import icons from "../../constants/icons";
import State from "../State";
import { api } from "../../api/api";


const SendMessage = ({ channel, isEditing, channelId, messageId, value, onClose, isDms }) => {
    const { auth } = useContext(AuthContext);
    const { users } = useUser();
    const { socket } = useContext(SocketContext);
    const [message, setMessage] = useState(value);
    const [mention, setMention] = useState([]);
    const [mentionFlag, setMentionFlag] = useState(false);
    const isTyping = useRef(false);

    const [fileList, setFileList] = useState([]);
    const [uploadProgress, setUploadProgress] = useState({ total: 0 });
    const [isUploading, setIsUploading] = useState(false);
    const fileRef = useRef();
    const SERVER_URL = "http://localhost:5001";

    useEffect(() => {
        setMessage('');
        setFileList([]);
        setMention([]);
    }, [channel, channelId, messageId, onClose])


    const handleFile = (e) => {
        const files = Array.from(e.target.files || []);
        if (files.length === 0) return;
        const existing = new Set(fileList.map(f => f.name));
        const unique = files.filter(f => !existing.has(f.name));
        setFileList(prev => [...prev, ...unique]);
        e.target.value = "";
    }
    const removefile = (fileName) => {
        let temp = fileList.filter(file => file.name !== fileName)
        // (temp)
        setFileList(temp);
    }

    const sendFile = async () => {
        // if (fileList.length === 0 && message.length === 0) {
        //     toast.warning('Please attach a file or write a message');
        //     return;
        // }
        const formData = new FormData();
        formData.append('channel', channelId);
        formData.append('parent', messageId);
        if (message) formData.append('message', message);
        fileList.forEach(file => {
            formData.append('file', file);
        });
        try {
            setIsUploading(true);
            setUploadProgress({ total: 0 });
            const result = await api.request({
                url: SERVER_URL + `/file/upload`,
                method: "POST",
                data: formData,
                onUploadProgress: (evt) => {
                    if (!evt.total) return;
                    const percent = Math.round((evt.loaded * 100) / evt.total);
                    setUploadProgress({ total: percent });
                }
            })
            toast.success('Uploaded successfully');
            return result.data.files ?? [];

            onClose?.();
        } catch (error) {
            // toast.error('Upload failed');
        } finally {
            setIsUploading(false);
        }
    }





    const removemention = (val) => {
        let temp = mention.filter(mention1 => mention1 !== val)
        // (temp)
        setMention(temp);
    }
    const handleMention = (_id) => {
        if (mention.includes(_id)) {
            toast.warning('The member has been already mentioned')
            setMentionFlag(false);
        }
        else {
            setMention([...mention, _id]);
        setMentionFlag(false);
        }
        setMessage(message.replace("@", ''));
        // setMessage(message + `${users.filter(val => val._id === _id)[0].username}`);
        
    }
    const handleSend = async() => {
        let uploadfiles = {};
        uploadfiles = await sendFile();
        // if (isEditing && mention.length === 0) {
        //     socket.emit(
        //         `${REQUEST.MESSAGE}_${METHOD.CREATE}`,
        //         {
        //             channel: channelId,
        //             parent: messageId,
        //             message,
        //         }
        //     );
        // } else {
            // console.log(uploadfiles, message);
            if(!uploadfiles && !message) {
                toast.warning('Please Correct Message Input');
            }
            else {
                socket.emit(
                `${REQUEST.MESSAGE}_${METHOD.CREATE}`,
                {
                    channel: channelId,
                    parent: messageId,
                    message,
                    mention,
                    uploadfiles
                }
            );
            }
            

        // }
        setMessage('');
        setFileList([]);
        setUploadProgress({ total: 0 });
        setMention([]);
        onClose?.();
    }

    const handleTyping = () => {
        if (isTyping.current)
            return;

        isTyping.current = true;

        socket.emit(REQUEST.TYPING, {
            channelId,
            messageId,
        });

        // setTimeout(() => {
        //     isTyping.current = false;
        // }, 2500);
    }

    const onFlag_mention = () => {
        setMentionFlag(!mentionFlag);
    }
    return (
        <Flex p={4} gap={4}>
            
            <VStack w="100%">
                {mentionFlag && <VStack w={'10%'} py={4} color={"red"} pos={"absolute"} bottom={'150px'} left={'20px'} bg={'#88888832'} border={"none"} borderRadius={"10px"}>
                    {channel?.members && channel?.members.map((member) => {
                        return (
                            member !== auth._id && <HStack rounded={4}  onClick={() => handleMention(member)} cursor={"pointer"} textAlign={'center'} 
                            _hover={{ bg: 'white', color: 'black' }}>
                                <State state = {users?.filter(val => val._id === member)[0]?.state} avatar = {users?.filter(val => val._id === member)[0]?.avatar}/>
                                <Text>{users?.filter(val => val._id === member)[0]?.username}</Text>
                                </HStack>
                        )
                    })}
                </VStack>}
                <Textarea
                    value={message ?? ""}
                    onClick={() => setMentionFlag(0)}
                    onChange={(e) => setMessage(e.target.value)}
                    onKeyDown={(e) => {
                        if (e.key === 'Enter' && !e.shiftKey) {
                            handleSend();
                            e.preventDefault();
                        }
                        if (e.key === '@') {
                            onFlag_mention()
                        }
                        if(e.key === "Backspace") {
                            setMentionFlag(0);
                        }
                        handleTyping();
                    }} m={'0 !important'} resize={"none"} rows={3} width={"100%"} _focus={{ border: "0.5px solid rgba(157, 149, 149, 0.27)" }} borderTopRadius={"10px"} />
                    <HStack w = "100%" position ="absolute" left = "20px">

                    {Array.isArray(mention) && mention.length > 0 && mention.map((val, idx) => {
                                return (
                                    <Flex key={idx} rounded={4} px={'2px'} gap={2} alignItems={"center"} justifyContent={"center"} bg = "#88888832" boxShadow={"10px 10px 10px #888"}>
                                        <Text lineHeight={'15px'} fontSize={15} >{users.filter(user => user._id === val)[0].username}</Text>
                                        <CloseButton w={"unset"} h={"unset"} fontSize={10} onClick={() => removemention(val)} />
                                    </Flex>
                                )
                            })}
                    </HStack>
                <HStack width={"100%"} fontSize={"22px"} bg={"#0001"} paddingInline={10} paddingBlock={2} gap={4} justifyContent={"space-between"}>
                    
                    <HStack gap={2} pos={"absolute"} left={"20px"} bottom={'52px'}>
                            {Array.isArray(fileList) && fileList.length > 0 && fileList.map((file_, dix) => {
                                return (
                                    <Flex key={dix} rounded={4} px={'2px'} gap={2} alignItems={"center"} justifyContent={"center"} bg = "#88888832" boxShadow={"10px 10px 10px #888"}>
                                        <Text lineHeight={'15px'} fontSize={15} >{file_.name}</Text>
                                        <CloseButton w={"unset"} h={"unset"} fontSize={10} onClick={() => removefile(file_.name)} />
                                    </Flex>
                                )
                            })}
                            {isUploading && (
                                <Flex w={'200px'} alignItems={'center'} gap={2}>
                                    <Progress value={uploadProgress.total} size='xs' w={'100%'} />
                                    <Text fontSize={12}>{uploadProgress.total}%</Text>
                                </Flex>
                            )}
                        </HStack>
                    <HStack gap ="4">
                        <Input type="file" ref={fileRef} hidden multiple onChange={handleFile} />
                        <Icon cursor={"pointer"}  onClick={() => {
                            fileRef.current.click();
                        }}>{icons.plus}</Icon>
                    <Icon cursor={"pointer"} onClick = {() => onFlag_mention()}> {icons.atmark}</Icon>
                    </HStack>
                    <Icon onClick={handleSend} cursor={"pointer"}>{icons.send}</Icon>
                </HStack>
            </VStack>
        </Flex>
    )
}

export default SendMessage;
