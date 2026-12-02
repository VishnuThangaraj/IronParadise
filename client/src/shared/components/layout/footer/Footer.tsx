import FooterStatus from "./components/FooterStatus";
import FooterCredits from "./components/FooterCredits";
import FooterCopyright from "./components/FooterCopyrights";

import { selectIsOnline } from "@/shared/redux/server-status/serverStatusSelector";
import { useSelector } from "react-redux";

const Footer = () => {
  const isOnline = useSelector(selectIsOnline);
  return (
    <footer className="w-full py-3.5 px-4 sm:px-6 lg:px-8 border-t border-slate-200/80 dark:border-slate-800/80 bg-white/85 dark:bg-slate-950/85 backdrop-blur-md grid grid-cols-1 md:grid-cols-3 items-center gap-2.5 text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 font-medium tracking-wide transition-colors duration-300">
      <div className="flex justify-center md:justify-start">
        <FooterStatus isOnline={isOnline} />
      </div>
      <div className="flex justify-center">
        <FooterCopyright />
      </div>
      <div className="flex justify-center md:justify-end">
        <FooterCredits />
      </div>
    </footer>
  );
};

export default Footer;
