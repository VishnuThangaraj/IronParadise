import { useState } from "react";
import { LuUserCheck } from "react-icons/lu";

export interface TrainerAvatarProps {
  profileImage?: string;
  name?: string;
  size?: "sm" | "md";
}

const SIZE_CLASSES = {
  sm: {
    box: "w-8 h-8 rounded-xl",
    icon: "w-4 h-4",
  },
  md: {
    box: "w-12 h-12 rounded-2xl",
    icon: "w-5 h-5",
  },
} as const;

/**
 * Displays a trainer's profile photo when available and valid, falling back
 * to a tinted indigo user-check badge.
 */
const TrainerAvatar = ({
  profileImage,
  name = "Trainer",
  size = "sm",
}: TrainerAvatarProps) => {
  const [imgError, setImgError] = useState(false);
  const classes = SIZE_CLASSES[size];

  if (profileImage && !imgError) {
    return (
      <div
        className={`${classes.box} overflow-hidden shrink-0 border border-slate-200 dark:border-slate-700 shadow-xs bg-slate-100 dark:bg-slate-800`}
      >
        <img
          src={profileImage}
          alt={name}
          className="w-full h-full object-cover block"
          onError={() => setImgError(true)}
        />
      </div>
    );
  }

  return (
    <div
      className={`${classes.box} bg-indigo-500/20 dark:bg-indigo-500/25 text-indigo-700 dark:text-indigo-200 border border-indigo-400/35 flex items-center justify-center shadow-xs shrink-0`}
    >
      <LuUserCheck className={classes.icon} />
    </div>
  );
};

export default TrainerAvatar;
