import { useState, useEffect, useCallback } from "react";
import { useDispatch, useSelector } from "react-redux";
import { FiSun, FiMoon, FiUsers, FiMessageSquare } from "react-icons/fi";
import { type AppDispatch } from "@/app/store";
import { ping } from "@/shared/api/connectionAPI";
import { setOnline } from "@/shared/redux/server-status/serverStatusSlice";
import { selectIsOnline } from "@/shared/redux/server-status/serverStatusSelector";

import { loginBg } from "@/modules/auth/assets";
import logoDark from "@/shared/assets/images/logo-dark.webp";
import logoWhite from "@/shared/assets/images/logo-white.webp";

import { useTheme } from "@/shared/hooks/useTheme";
import { useNavigation } from "@/shared/hooks/useNavigation";

import { Checkbox } from "@mui/material";
import Input from "@/shared/components/ui/forms/Input";
import FormField from "@/shared/components/ui/forms/FormField";
import useLogin from "@/modules/auth/hooks/use-login";

import Button from "@/shared/components/ui/buttons/Button";
import HeaderButton from "@/shared/components/ui/buttons/HeaderButton";
import Container from "@/shared/components/ui/containers/Container";
import { developerGithubURL } from "@/config/appConfig";
import authFields, { type AuthField } from "../constants/auth.fields";
import {
  DemoCredentialsTag,
  type DemoCredential,
} from "../components/DemoCredentialsTag";
import ServerWakeModal, {
  type ServerWakeStatus,
} from "../components/ServerWakeModal";

let hasAcknowledgedWakeNotice = false;

const demoCredentials: DemoCredential[] = [
  ...(import.meta.env.VITE_ADMIN_USERNAME && import.meta.env.VITE_ADMIN_PASSWORD
    ? [
        {
          role: "admin" as const,
          label: "Admin Access",
          username: import.meta.env.VITE_ADMIN_USERNAME,
          password: import.meta.env.VITE_ADMIN_PASSWORD,
        },
      ]
    : []),
  ...(import.meta.env.VITE_TRAINER_USERNAME &&
  import.meta.env.VITE_TRAINER_PASSWORD
    ? [
        {
          role: "trainer" as const,
          label: "Trainer Access",
          username: import.meta.env.VITE_TRAINER_USERNAME,
          password: import.meta.env.VITE_TRAINER_PASSWORD,
        },
      ]
    : []),
  ...(import.meta.env.VITE_MEMBER_USERNAME &&
  import.meta.env.VITE_MEMBER_PASSWORD
    ? [
        {
          role: "member" as const,
          label: "Member Access",
          username: import.meta.env.VITE_MEMBER_USERNAME,
          password: import.meta.env.VITE_MEMBER_PASSWORD,
        },
      ]
    : []),
];

const AuthPage = () => {
  const dispatch = useDispatch<AppDispatch>();
  const isOnline = useSelector(selectIsOnline);
  const [rememberPassword, setRememberPassword] = useState(false);
  const [isWakeModalOpen, setIsWakeModalOpen] = useState(
    () => !hasAcknowledgedWakeNotice,
  );
  const [wakeStatus, setWakeStatus] = useState<ServerWakeStatus>(() =>
    isOnline ? "online" : "waking",
  );
  const {
    login,
    isLoggingIn,
    handleChange,
    handleSubmit,
    autoFillCredentials,
  } = useLogin();
  const { isDark, toggleTheme } = useTheme();
  const { navigate, openInNewTab } = useNavigation();

  const dispatchWakePing = useCallback(async () => {
    try {
      await ping();
      dispatch(setOnline(true));
      return "online" as const;
    } catch {
      dispatch(setOnline(false));
      return "error" as const;
    }
  }, [dispatch]);

  useEffect(() => {
    let active = true;
    dispatchWakePing().then((nextStatus) => {
      if (active) setWakeStatus(nextStatus);
    });

    return () => {
      active = false;
    };
  }, [dispatchWakePing]);

  const handleCloseWakeModal = () => {
    hasAcknowledgedWakeNotice = true;
    setIsWakeModalOpen(false);
  };

  const handleRetryWake = () => {
    setWakeStatus("waking");
    dispatchWakePing().then(setWakeStatus);
  };

  const effectiveWakeStatus: ServerWakeStatus = isOnline
    ? "online"
    : wakeStatus;

  return (
    <div className="relative min-h-screen">
      {/* Background */}
      <div
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: `url(${loginBg})` }}
      />
      {/* Light Mode Overlay */}
      <div className="absolute inset-0 bg-linear-to-b from-slate-300/70 via-slate-400/50 to-indigo-100/75 pointer-events-none transition-opacity duration-500 opacity-100 dark:opacity-0" />
      {/* Dark Mode Overlay */}
      <div className="absolute inset-0 bg-linear-to-b from-slate-950/90 via-slate-950/85 to-indigo-950/80 pointer-events-none transition-opacity duration-500 opacity-0 dark:opacity-100" />
      {/* Theme Toggle */}
      <div className="flex flex-col absolute top-6 left-6 z-20 gap-2">
        <HeaderButton
          variant="secondary"
          onClick={toggleTheme}
          ariaLabel="Toggle Theme"
          iconClassName="text-indigo-600 dark:text-amber-400"
          icon={isDark ? <FiSun size={16} /> : <FiMoon size={16} />}
          text={isDark ? "LIGHT MODE" : "DARK MODE"}
        />
      </div>
      {/* Mode Switch */}
      <div className="flex flex-col absolute top-6 right-6 z-20 gap-2">
        <HeaderButton
          variant="blue"
          ariaLabel="Kiosk Mode"
          icon={<FiUsers />}
          onClick={() => navigate("/attendance-kiosk")}
          text="KIOSK MODE"
        />
        <HeaderButton
          variant="green"
          ariaLabel="Contact Us"
          icon={<FiMessageSquare />}
          onClick={() => navigate("/contact-us")}
          text="CONTACT US"
        />
      </div>

      {/* Demo Credentials Tag */}
      <DemoCredentialsTag
        credentials={demoCredentials}
        onAutoFill={autoFillCredentials}
      />

      {/* Server Wake-Up Modal */}
      <ServerWakeModal
        open={isWakeModalOpen}
        status={effectiveWakeStatus}
        onClose={handleCloseWakeModal}
        onRetry={handleRetryWake}
      />

      {/* Content */}
      <div className="relative z-10 flex min-h-screen items-center justify-center">
        <div className="flex flex-col justify-between gap-10">
          {/* Logo */}
          <div
            onClick={() => openInNewTab(developerGithubURL)}
            className="flex items-center justify-center hover:scale-105 transition-all duration-300 ease-out cursor-pointer"
          >
            <img
              src={logoDark}
              alt="IronParadise Logo"
              draggable={false}
              className="h-12 w-auto block dark:hidden object-contain select-none"
            />
            <img
              src={logoWhite}
              alt="IronParadise Logo"
              draggable={false}
              className="h-12 w-auto hidden dark:block object-contain select-none"
            />
          </div>

          {/* Auth Fields */}
          <Container className="flex-col align-middle items-center gap-2 py-10 px-8 sm:p-4">
            <div className="text-2xl font-bold text-gray-700 dark:text-white">
              Sign in to account
            </div>
            <div className="text-sm font-medium tracking-wide text-gray-600 dark:text-gray-400">
              Enter your user id & password to login
            </div>

            {/* Sign in Field */}
            <form onSubmit={handleSubmit} className="w-full sm:w-90">
              <div className="grid w-full grid-cols-1 sm:grid-cols-12 gap-0 md:gap-5 pt-5">
                {authFields.map((field: AuthField, index: number) => {
                  return (
                    <FormField key={`auth-field-${index}`} size={field.size}>
                      <Input
                        label={field.label}
                        name={field.name}
                        type={field.type}
                        value={login[field.name]}
                        onChange={handleChange}
                        placeholder={field.placeholder}
                        size={field.size}
                        disabled={isLoggingIn}
                        className={
                          isLoggingIn ? "opacity-60 cursor-not-allowed" : ""
                        }
                        labelClassName="font-semibold"
                      />
                    </FormField>
                  );
                })}
              </div>
              <div className="flex justify-between w-full text-sm gap-3 md:gap-1 px-1 pt-3 pb-5 md:py-7 select-none">
                <label className="items-center cursor-pointer group">
                  <Checkbox
                    checked={rememberPassword}
                    onChange={(e) => setRememberPassword(e.target.checked)}
                    disabled={isLoggingIn}
                    size="small"
                    sx={{
                      p: 0,
                      color: "rgba(100, 116, 139, 0.7)",
                      ".dark &": {
                        color: "rgba(255, 255, 255, 0.3)",
                      },
                      "&.Mui-checked": {
                        color: "black !important",
                      },
                    }}
                  />
                  <span className="ms-2 text-slate-600 group-hover:text-slate-800 dark:text-gray-300 dark:group-hover:text-white transition-colors">
                    Remember me
                  </span>
                </label>
                <div className="cursor-pointer pe-1 text-slate-700 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white transition-colors font-medium text-center">
                  Forgot Password ?
                </div>
              </div>
              <div className="w-full mt-0.5 mb-1.5">
                <Button
                  type="submit"
                  variant="black"
                  loading={isLoggingIn}
                  className="w-full font-semibold text-sm"
                >
                  {isLoggingIn ? "Signing in..." : "Sign in"}
                </Button>
              </div>
            </form>
          </Container>
        </div>
      </div>
    </div>
  );
};

export default AuthPage;
