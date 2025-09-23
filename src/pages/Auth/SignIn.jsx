import { HStack, Box, VStack, Text, Input, Button, Image} from "@chakra-ui/react";
import { useState, useEffect, useRef, useContext} from "react";
import { Link } from "react-router-dom";
import defaultAvatar from "../../assets/ic128.png"
import { AuthContext } from "../../context/AuthProvider";
import { Validator } from "../../utils/validator";
import { toast } from "react-toastify";

const SignIn = () => {

    const {Login} = useContext(AuthContext);
const [userInfo, setUserInfo] = useState({
        email:'', password:''
    })
    const onHandleChanged = (e) => {
        setUserInfo({...userInfo, [e.target.name] : e.target.value})
    }
    const onSubmit = () => {
        const {email, password} = userInfo;
        if(!Validator(email) || !Validator(password)) {
            toast.warning("Email or password Input must be filled.")
            return;
        }
        Login({email, password});        
    }
    return (
        <HStack w={"full"} h={"100vh"} justifyContent={"center"} alignItems={"center"} bg={"var(--first)"}>
            <Box w={"400px"} h={"500px"} borderRadius={"10px"} bg={"var(--primary)"} padding="32px">
                <VStack w={"100%"} h={"100%"} justifyContent={"space-between"}>
                    <Text fontSize={"40px"} fontWeight={"600"} color="white">Sign In</Text>
                    
                    <VStack w={"100%"} gap="24px">
                        <Input type="text" name="email" placeholder="John@email.com" onChange={(event) => onHandleChanged(event)} color={"white"} />
                        <Input type="password" name="password" placeholder="...password" onChange={(event) => onHandleChanged(event)} color={"white"} />
                        <Button onClick={() => onSubmit()} _hover={{ bg: "palegreen" }}>Sign In</Button>

                    </VStack>
                    <HStack color="white" w="100%" justifyContent={"space-between"}>
                        <Text>Have not you ever signed up?</Text>
                        <Link to="/auth/signup">Go to SignUp</Link>
                    </HStack>
                </VStack>
            </Box>
        </HStack>
    );
}

export default SignIn;