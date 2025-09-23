import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { io } from "socket.io-client";
import { REQUEST, METHOD } from "../constants/chat";
import { AuthContext } from "./AuthProvider";
import { STATUS } from "../constants/chat";

export const SocketContext = createContext();

const SocketProvider = (props) => {
  const { auth, setAuth} = useContext(AuthContext);
  // const {token1} = useContext(AuthContext); 
  const token = window.localStorage.getItem('user_token')?.slice(7);
  // const token = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6IjY4MDBhNjIxYjM2MWJmNDhjN2NiN2I3ZCIsImVtYWlsIjoienhjdndlcnQzNDU4QGdtYWlsLmNvbSIsInVzZXJuYW1lIjoiTGVvbmVsIiwiaWF0IjoxNzQ0ODcyOTk3LCJleHAiOjE3NDQ5NTkzOTd9.e2wFq4dxOMz1T1snOOl7aJtH2IJCw15vrxcBXKrIsEg";
  const socket = useMemo(() => {
    if (auth.email) {
      return io(`${process.env.REACT_APP_BASE_URL}`, { extraHeaders: { token } })
    }
  }, [auth]);
  const [isConnected, setIsConnected] = useState(false);

  // socket.on('connect', () => {
  //   console.log("connected_________________________");
  //   setIsConnected(true);
  // });

  // socket.on('disconnect', () => {
  //   setIsConnected(false);
  //   console.log("disconnect>?>>>>>>>>>>>>>>>>>>>>>>");
  // });


  // useEffect(() => {
  // }, [socket]);
  useEffect(() => {
    if (socket) {
      socket.emit(REQUEST.AUTH, token);
    }
  }, [socket])
  useEffect(() => {
    if (socket) {
      socket.on(`${REQUEST.AUTH}_${METHOD.UPDATE}`, (status, data) => {
        if(status === STATUS.SUCCESS)
        // console.log(data);
        setAuth(data);
      })
    }

  }, [socket])

  return (
    <SocketContext.Provider
      value={{
        isConnected,
        socket,
      }}
    >
      {props.children}
    </SocketContext.Provider>
  );
};

export default SocketProvider;
