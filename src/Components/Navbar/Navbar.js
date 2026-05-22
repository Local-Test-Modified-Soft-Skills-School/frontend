import React, { useEffect, useState, useCallback } from "react";
import { useSelector, useDispatch } from "react-redux";
import { logout, getUserInfo } from "../../Redux/Actions/userActions";
import { usePermission } from "../../contexts/PermissionsContext";
import "./Navbar.css";
import NotificationSidebar from "../Notifications/Notifications";
import UserIcon from "../../Assets/Images/UserIcon.png";
import NotificationIcon from "../../Assets/Images/notifications.png";
import Container from "react-bootstrap/Container";
import Nav from "react-bootstrap/Nav";
import Navbar from "react-bootstrap/Navbar";
import NavDropdown from "react-bootstrap/NavDropdown";
import { useNotifications } from "../Notifications/NotificationsContext";

const NavbarMain = () => {
  const dispatch = useDispatch();
  const { userInfo } = useSelector((state) => state.auth);
  const storedToken = localStorage.getItem("authToken");
  const isLoggedIn = Boolean(userInfo?.token || storedToken);

  const canViewUsers = usePermission("users:view");
  const canViewRoles = usePermission("roles:view");
  const canCreateTests = usePermission("tests:create");
  const canSendNotifications = usePermission("notifications:send");

  const canAccessAdminPanel = canViewUsers || canViewRoles;
  const canAccessTestConstructor = canCreateTests;
  const showAdminMenu = canAccessAdminPanel || canAccessTestConstructor || canSendNotifications;

  const [isSidebarVisible, setIsSidebarVisible] = useState(false);
  const { unreadCount } = useNotifications();

  const openSidebar = useCallback(() => setIsSidebarVisible(true), []);
  const closeSidebar = useCallback(() => setIsSidebarVisible(false), []);

  const { setUnreadCount } = useNotifications();

  const handleUnreadCountChange = useCallback(
    (count) => {
      setUnreadCount(count);
    },
    [setUnreadCount]
  );

  const handleLogout = useCallback(() => {
    dispatch(logout());
  }, [dispatch]);

  useEffect(() => {
    if (isLoggedIn && !userInfo) {
      dispatch(getUserInfo());
    }
  }, [dispatch, isLoggedIn, userInfo]);

  return (
    <div className="navbar_main">
      <Navbar expand="lg" className="bg-body-tertiary navbar text-center">
        <Container fluid>
          <Navbar.Toggle aria-controls="navbarScroll" className="navbar-toggler" />

          {isLoggedIn && (
            <div className="navbar-icons-mobile">
              <div
                className="notification"
                onClick={openSidebar}
                style={{ position: "relative" }}
              >
                <img
                  id="notification-icon"
                  src={NotificationIcon}
                  alt="Notification Icon"
                />
                {unreadCount > 0 && (
                  <span className="notification-badge">{unreadCount}</span>
                )}
              </div>
              <div
                className="user-profile"
                onClick={() => (window.location.href = "/profile")}
                style={{ cursor: "pointer" }}
              >
                <img
                  style={{ width: "50px", backgroundColor: "white" }}
                  src={UserIcon}
                  alt="User Icon"
                />
              </div>
            </div>
          )}

          <Navbar.Collapse id="navbarScroll">
            <Nav
              className="me-auto my-2 my-lg-0"
              style={{ width: "100%" }}
              navbarScroll
            >
              {isLoggedIn && (
                <Nav.Link className="navbar_link" href="/main">
                  Головна
                </Nav.Link>
              )}
              {showAdminMenu && (
                <NavDropdown
                  className="navbar_link"
                  title="Адмін"
                  id="adminMenuDropdown"
                >
                  {canAccessAdminPanel && (
                    <NavDropdown.Item
                      href="/adminpanel"
                      data-testid="admin_panel_link"
                      className="admin-dropdown-item"
                    >
                      Адмін Панель
                    </NavDropdown.Item>
                  )}
                  {canAccessTestConstructor && (
                    <NavDropdown.Item
                      href="/test_constructor"
                      data-testid="constructor_link"
                      className="admin-dropdown-item"
                    >
                      Конструктор
                    </NavDropdown.Item>
                  )}
                  {canSendNotifications && (
                    <NavDropdown.Item
                      href="/adminnotifications"
                      className="admin-dropdown-item"
                    >
                      Сповіщення
                    </NavDropdown.Item>
                  )}
                </NavDropdown>
              )}

              {!isLoggedIn && (
                <>
                  <Nav.Link className="navbar_link" href="/login">
                    Увійти
                  </Nav.Link>
                  <Nav.Link className="navbar_link" href="/registration">
                    Реєстрація
                  </Nav.Link>
                </>
              )}

              {isLoggedIn && (
                <Nav.Link
                  className="navbar_link navbar_link_logout_mobile"
                  onClick={handleLogout}
                >
                  Вийти
                </Nav.Link>
              )}
            </Nav>
          </Navbar.Collapse>

          {isLoggedIn && (
            <div className="navbar-desktop-wrapper">
              <div className="navbar-icons-desktop">
                <div
                  className="notification"
                  onClick={openSidebar}
                  style={{ position: "relative" }}
                >
                  <img
                    id="notification-icon"
                    src={NotificationIcon}
                    alt="Notification Icon"
                  />
                  {unreadCount > 0 && (
                    <span className="notification-badge">{unreadCount}</span>
                  )}
                </div>
                <div
                  className="user-profile"
                  onClick={() => (window.location.href = "/profile")}
                  style={{ cursor: "pointer", marginRight: "10px" }}
                >
                  <img
                    style={{ width: "50px", backgroundColor: "white" }}
                    src={UserIcon}
                    alt="User Icon"
                  />
                </div>
                <Nav.Link
                  className="navbar_link_exit"
                  onClick={handleLogout}
                  style={{ width: "85px", backgroundColor: "white" }}
                >
                  Вийти
                </Nav.Link>
              </div>
            </div>
          )}
        </Container>
      </Navbar>
      <NotificationSidebar
        isVisible={isSidebarVisible}
        onClose={closeSidebar}
        onUnreadCountChange={handleUnreadCountChange}
      />
    </div>
  );
};

export default NavbarMain;