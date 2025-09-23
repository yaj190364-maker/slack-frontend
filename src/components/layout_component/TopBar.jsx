import { HStack, VStack, Input, Text} from "@chakra-ui/react";

const TopBar = () => {
    return (
        <HStack w = {"full"} h = "40px" bg = {"var(--primary)"} color = {"white"}>
            <HStack minWidth = {"20%"} justifyContent={"flex-end"}><Text>Welcome</Text></HStack>
            <HStack minWidth = {"80%"} padding = "8px">
                <Input h ={"24px"} w = {"70%"} placeholder="...search" color = {"12px"} paddingInline = "4px"/>
            </HStack>
        </HStack>
    )
}

export default TopBar;