import { HStack, Box, VStack, Text, Input, Button, Image } from "@chakra-ui/react";
import { useState, useEffect, useRef, useContext } from "react";
import { Link } from "react-router-dom";
import defaultAvatar from "../../assets/ic128.png"
import { AuthContext } from "../../context/AuthProvider";
import { Validator } from "../../utils/validator";
import { toast } from "react-toastify";

const SignUp = () => {

    const { onSignUp } = useContext(AuthContext);

    const [userInfo, setUserInfo] = useState({
        username: '', email: '', password: '', c_password: ""
    })

    const [avatar, setAvatar] = useState({
        path: defaultAvatar, file: null
    })
    const avatarRef = useRef(null);
    const onOpenImage = () => {
        avatarRef.current.click();
    }
    const onChangeAvatar = (event) => {
        const file = event.target.files[0];
        const fileReader = new FileReader();
        fileReader.onload = (event) => {
            setAvatar({ path: event.target.result, file });
        }
        fileReader.readAsDataURL(file);
    }



    const onSubmit = () => {
        const { username, email, password } = userInfo;
        if(!email.includes("@", ".")) {
            toast.warning("Email Input Error");
        }
        if (!Validator(password) || !Validator(username)) {
            toast.warning("password and username Input must be filled.")
            return;
        }
        const formData = new FormData();
        formData.append("username", username);
        formData.append("email", email);
        formData.append("password", password);
        formData.append("avatar", avatar.file);
        onSignUp(formData);

    }
    const onHandleChanged = (e) => {
        setUserInfo({ ...userInfo, [e.target.name]: e.target.value })
    }
    return (
        <HStack w={"full"} h={"100vh"} justifyContent={"center"} alignItems={"center"} bg={"var(--primary)"}>
            <Box w={"500px"} h={"600px"} borderRadius={"10px"} bg="#501e50" padding="32px">
                <VStack w={"100%"} h={"100%"} gap="30px">
                    <Text fontSize={"40px"} fontWeight={"600"} color="white">Sign Up</Text>
                    <HStack w={"100px"} h={"100px"} >
                        <Image onClick={onOpenImage} src={avatar.path} borderRadius={"30px"} />
                        <Input ref={avatarRef} type="file" onChange={onChangeAvatar} hidden />
                    </HStack>
                    <VStack w={"100%"} gap="8px">
                        <Input type="text" name="username" placeholder="John" onChange={(event) => onHandleChanged(event)} color={"white"} />
                        <Input type="text" name="email" placeholder="John@email.com" onChange={(event) => onHandleChanged(event)} color={"white"} required/>
                        <Input type="password" name="password" placeholder="...password" onChange={(event) => onHandleChanged(event)} color={"white"} />
                        <Input type="password" name="password" placeholder="...password" onChange={(event) => onHandleChanged(event)} color={"white"} />
                        <Button onClick={() => onSubmit()} _hover={{ bg: "palegreen" }}>Sign Up</Button>

                    </VStack>
                    <HStack color="white" w="100%" justifyContent={"space-between"}>
                        <Text>You Has Already been Signed Up...</Text>
                        <Link to="/auth/signin">Go to Signin</Link>
                    </HStack>
                </VStack>
            </Box>
        </HStack>
    );
}

export default SignUp;