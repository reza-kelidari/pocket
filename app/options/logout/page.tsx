"use client";

import Box from "@/components/Box";
import Description from "@/components/Description";
import NavbarTitle from "@/components/NavbarTitle";

export default function Logout() {
  return (
    <div className="p-7.5 grid gap-15">
      <div className="grid gap-7.5">
        <NavbarTitle title="خروج از حساب" />
      </div>

      <div className="grid gap-10">
        <Box className="gap-5">
          <h1 className="text-sm text-red">خروج از حساب</h1>

          <Description>
            با خروج از حساب، روی این دستگاه از برنامه بیرون میاین. اطلاعات
            حسابتون روی سرور محفوظ می‌مونه و با ورود دوباره میتونین ادامه بدین.
          </Description>

          <button
            type="button"
            onClick={() => {
              void fetch("/api/auth/logout", { method: "POST" }).finally(() => {
                location.replace("/login");
              });
            }}
            className="w-full bg-red hover:opacity-80 transition text-white text-sm py-3 px-4 rounded-2xl cursor-pointer"
          >
            خروج از حساب
          </button>
        </Box>
      </div>
    </div>
  );
}
