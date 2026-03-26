import { jwtDecode } from "jwt-decode";
import Cookies from "js-cookie";

export function UseRole() {
    const token = Cookies.get("token");
    if (!token) return null;

    const decodedToken = jwtDecode(token);
    return decodedToken.role;
}

export default UseRole;
