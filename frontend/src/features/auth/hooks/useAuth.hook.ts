import { useContext } from "react";
import { AuthContext } from "../../../context/AuthContext";
import { login } from "../api/auth.api";

type Data = {
    email: string,
    password: string
}

export function useAuth () {

     const context = useContext(AuthContext);

     if (!context) {
      throw new Error("useAuth must be used within AuthContextProvider");
     }

     const {user, setUser, loading, setLoading} = context;

     async function handleLogin ({email, password}: Data) {
        setLoading(true);
        try{
            const response = await login({email,password});
            setUser(response.user);
            return response;
        }
        catch(error: unknown){
           console.log(error);
           throw error;
        }
        finally{
            setLoading(false);
        }
     }

     function handleLogout () {
        setUser(null);
     }

     return {
        handleLogin,
        handleLogout,
        user,
        loading,
        isAuthenticated: !!user
     }
}
