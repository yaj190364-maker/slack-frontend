import { createContext, useEffect, useState } from "react";
import { toast } from "react-toastify";
// import axios from "axios";
import { useNavigate } from "react-router-dom";
import { api } from "../api/api";

export const AuthContext = createContext();

const AuthProvider = (props) => {
  const navigate = useNavigate();
  const SERVER_URL = "http://localhost:5001/auth";

  const [auth, setAuth] = useState({
    _id:"", username:"", email:"", state:"offline", avatar:"",
  })
  const [token, setToken] = useState("")
  const [token1, setToken1] = useState("");

  const onSignUp = async (data) => {
    const result = await api.request({
      url: SERVER_URL + '/signup',
      method: "POST",
      data: data
    })
    if(result.status == 200) {
      toast.success("SignUp Success")
      navigate('/auth/signin');
    }
    else if (result.status === 401){
      toast.warning(`${result.data.mes}`)
      navigate("/auth/signup")
    }
  }

  const Login = async (data) => {
    const result = await api.request({
      url: SERVER_URL + "/signin",
      method:'POST',
      data:data
    })
    // console.log("---------", result.status);
    if(result.status === 200) {
      window.localStorage.setItem('user_token', result.data.payload.Token);  
      setToken(result.data.payload.Token)
      toast.success("Login Success")
    }
    else if (result.status = 400 || result.status === 401){
      // console.log(11111);
      toast.warning(`${result.data.error}`)
      navigate("/auth/signin")
    }
  }

  useEffect(() => {
    CheckAuth();
    //react-hooks/exhaustive-deps
  }, [token])
  useEffect(()=> {
    if(!token) navigate('/auth/signin')
    //react-hooks/exhaustive-deps
  }, [])

  const CheckAuth = async() => {
    const token1 =window.localStorage.getItem("user_token");
    api.defaults.headers.common['Authorization'] = token1;
    const result = await api.request({
      url: SERVER_URL + "/checkauth",
      method:"POST",
      data: {token:token1}
    })
   if(result.data.status === "success") {
      setAuth(result.data.data);
      setToken1(token1);
      navigate('/home')
    }
  }

  const value = {
    onSignUp, Login, auth, token1, setAuth
  }
  return (
    <AuthContext.Provider
      value={value}
    >
      {props.children}
    </AuthContext.Provider>
  );
};

export default AuthProvider;
