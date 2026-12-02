import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";
import { useSelector } from "react-redux";

import { getInitials } from "@/shared/hooks/getInitials";
import { useNavigation } from "@/shared/hooks/useNavigation";
import type { User } from "@/modules/auth/types/user.types";
import { selectUser } from "@/modules/auth/redux/auth.selector";
import type { SearchItem } from "@/shared/components/layout/navbar/components/SearchModal";
import {
  GeneralSidebarItems,
  AdminSidebarItems,
  TrainerSidebarItems,
  MemberSidebarItems,
  type SidebarItemType,
} from "@/shared/components/layout/sidebar/constants/sidebarFields";

const PANEL_DESCRIPTIONS: Record<string, string> = {
  "/dashboard": "Overview of key metrics and activity",
  "/attendance": "Track and manage daily attendance",
  "/events": "View upcoming gym events and schedules",
  "/enquiry": "Manage member enquiries and leads",
  "/trainer/list": "View and manage all trainers",
  "/trainer/payroll": "Manage trainer salaries and payouts",
  "/trainer/add": "Register a new trainer profile",
  "/member/list": "View and manage gym members",
  "/member/add": "Register a new gym member",
  "/plan/diet/list": "Browse and manage diet plans",
  "/plan/diet/add": "Create a new diet plan",
  "/plan/workout/list": "Browse and manage workout routines",
  "/plan/workout/add": "Create a new workout plan",
  "/membership/list": "View and manage membership tiers",
  "/membership/add": "Create a new membership plan",
  "/payment": "Track membership payments and invoices",
  "/message": "View messages and communications",
  "/trainer/my-members": "View members assigned to you",
  "/trainer/members-attendance": "Track attendance for your members",
  "/member/my-attendance": "View your attendance history",
  "/member/my-trainer": "View your assigned trainer profile",
  "/member/my-plans": "Access your workout and diet plans",
  "/member/my-membership": "View your active membership details",
};

const flattenSidebarItems = (
  items: SidebarItemType[],
  defaultCategory: string,
): SearchItem[] => {
  const result: SearchItem[] = [];
  for (const item of items) {
    if (item.children?.length) {
      for (const child of item.children) {
        result.push({
          name: child.name,
          category: item.name,
          path: child.location,
          desc:
            PANEL_DESCRIPTIONS[child.location] ??
            `Open ${child.name} in ${item.name}`,
          icon: item.icon,
        });
      }
    } else {
      result.push({
        name: item.name,
        category: defaultCategory,
        path: item.location,
        desc:
          PANEL_DESCRIPTIONS[item.location] ?? `Navigate to ${item.name}`,
        icon: item.icon,
      });
    }
  }
  return result;
};

const useNavbar = () => {
  const user: User | null = useSelector(selectUser);
  const userInitials: string = getInitials((user?.fullName as string) ?? "");
  const { navigate } = useNavigation();

  // Profile
  const profileRef = useRef<HTMLDivElement>(null);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);

  // Search Modal
  const searchInputRef = useRef<HTMLInputElement>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [focusedSearchIndex, setFocusedSearchIndex] = useState(0);

  const searchablePanels = useMemo(() => {
    const role = user?.role?.toLowerCase() || "";
    const generalItems = GeneralSidebarItems.filter((item) => {
      if (role === "member" && item.name === "Attendance") return false;
      return true;
    });

    let roleItems: SidebarItemType[] = [];
    let roleCategory = "My Fitness";
    if (role === "admin") {
      roleItems = AdminSidebarItems;
      roleCategory = "Management";
    } else if (role === "trainer") {
      roleItems = TrainerSidebarItems;
      roleCategory = "Trainer Workspace";
    } else if (role === "member") {
      roleItems = MemberSidebarItems;
      roleCategory = "My Fitness";
    }

    return [
      ...flattenSidebarItems(generalItems, "General"),
      ...flattenSidebarItems(roleItems, roleCategory),
    ];
  }, [user?.role]);

  const filteredSearchItems = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return searchablePanels;
    return searchablePanels.filter(
      (item) =>
        item.name.toLowerCase().includes(query) ||
        item.category.toLowerCase().includes(query) ||
        item.desc.toLowerCase().includes(query) ||
        item.path.toLowerCase().includes(query),
    );
  }, [searchablePanels, searchQuery]);

  const handleSearchNavigation = useCallback(
    (path: string) => {
      navigate(path);
      setIsSearchOpen(false);
      setSearchQuery("");
      setFocusedSearchIndex(0);
    },
    [navigate],
  );

  const handleSearchKeyDown = useCallback(
    (e: ReactKeyboardEvent<HTMLInputElement>) => {
      if (e.key === "Escape") {
        e.preventDefault();
        setIsSearchOpen(false);
        return;
      }

      if (filteredSearchItems.length === 0) return;

      if (e.key === "ArrowDown") {
        e.preventDefault();
        setFocusedSearchIndex((prev) =>
          prev < filteredSearchItems.length - 1 ? prev + 1 : 0,
        );
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setFocusedSearchIndex((prev) =>
          prev > 0 ? prev - 1 : filteredSearchItems.length - 1,
        );
      } else if (e.key === "Enter") {
        e.preventDefault();
        const selected = filteredSearchItems[focusedSearchIndex];
        if (selected) {
          handleSearchNavigation(selected.path);
        }
      }
    },
    [filteredSearchItems, focusedSearchIndex, handleSearchNavigation],
  );

  // Focus search input and reset state when modal opens
  useEffect(() => {
    if (isSearchOpen) {
      setSearchQuery("");
      setFocusedSearchIndex(0);
      const timer = setTimeout(() => {
        searchInputRef.current?.focus();
      }, 50);
      return () => clearTimeout(timer);
    }
  }, [isSearchOpen]);

  // Keyboard shortcut for search (Ctrl + K / Cmd + K)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setIsSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const handleOpenLogoutModal = () => {
    setIsLogoutModalOpen(true);
  };

  // Click outside listener for profile dropdown
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setIsProfileOpen(false);
      }
    };

    window.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  return {
    user,
    profileRef,
    searchQuery,
    userInitials,
    isSearchOpen,
    isProfileOpen,
    searchInputRef,
    setSearchQuery,
    setIsSearchOpen,
    setIsProfileOpen,
    isLogoutModalOpen,
    focusedSearchIndex,
    filteredSearchItems,
    handleSearchKeyDown,
    handleSearchNavigation,
    setIsLogoutModalOpen,
    setFocusedSearchIndex,
    handleOpenLogoutModal,
  };
};

export default useNavbar;
