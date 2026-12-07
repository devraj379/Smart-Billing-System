export function clearAuthSession() {
    localStorage.removeItem("token");
    localStorage.removeItem("userId");
    localStorage.removeItem("userName");
    localStorage.removeItem("userEmail");
    localStorage.removeItem("userRole");
    document.body.classList.remove("sidebar-collapsed");
}

export function logout(navigate) {
    clearAuthSession();

    if (typeof navigate === "function") {
        navigate("/login", { replace: true });
    } else {
        window.location.replace("/login");
    }
}
