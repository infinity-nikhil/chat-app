import { useAuthStore } from "../store/useAuthStore";

function ChatPage() {
    const { logout } = useAuthStore();

    return (
        <div className="z-10">
            <button onClick={logout} className="auth-link">Logout</button>
        </div>
    );
}

export default ChatPage;