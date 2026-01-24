import { Pacifico } from "next/font/google";
import Link from "next/link";

const pacifico = Pacifico({
  subsets: ["latin"],
  weight: "400",
});

const Footer = () => {
  return (
    <footer className="px-6 pt-8 md:px-16 lg:px-36 w-full text-gray-300">
      <div className="flex flex-col md:flex-row justify-between w-full gap-10 border-b border-gray-500 pb-10">
        <div className="md:max-w-96">
          <h1
            className={`${pacifico.className} text-xl font-bold text-white drop-shadow-lg`}
          >
            TicketXpress
          </h1>
          <p className="mt-6 text-sm">
            TicketXpress is your go-to platform for seamless ticket booking
          </p>
        </div>
        <div className="flex-1 flex items-start md:justify-end gap-20 md:gap-40">
          <div>
            <h2 className="font-semibold mb-5">Company</h2>
            <ul className="text-sm space-y-2">
              <li>
                <Link href="/">Home</Link>
              </li>
              <li>
                <Link href="#">About us</Link>
              </li>
              <li>
                <Link href="#">Contact us</Link>
              </li>
              <li>
                <Link href="#">Privacy policy</Link>
              </li>
            </ul>
          </div>
          <div>
            <h2 className="font-semibold mb-5">Get in touch</h2>
            <div className="text-sm space-y-2">
              <p>+84-357-663-145</p>
              <p>sonphhe173195@fpt.edu.vn</p>
            </div>
          </div>
        </div>
      </div>
      <p className="text-center text-sm mt-6 pb-4">
        &copy; 2026 TicketXpress. All rights reserved.
      </p>
    </footer>
  );
};

export default Footer;
