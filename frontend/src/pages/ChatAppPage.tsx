import {useAuthStore} from "@/stores";
import {Logout} from "components";

const ChatAppPage = () => {
    const user = useAuthStore((s) => s.user);

    return (
        <div>
            {user?.username}
            <Logout />
        </div>
    );
};


export default ChatAppPage;