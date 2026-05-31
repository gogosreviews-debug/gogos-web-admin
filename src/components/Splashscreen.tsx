import Image from "next/image";
import logo from "@/public/logo.png";

export default function Splashscreen() {
  return (
    <div className="fixed inset-0 flex items-center justify-center bg-[#7a1e2b]">
      <Image
        src={logo}
        alt="GoGo's logo"
        priority
        className="h-auto w-[58vw] min-w-[170px] max-w-[360px]"
      />
    </div>
  );
}

