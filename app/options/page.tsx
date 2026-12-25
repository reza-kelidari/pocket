"use client";

import ListElement from "@/components/ListElement";
import NavbarTitle from "@/components/NavbarTitle";
import { IconComponent, IconProps } from "@/icons/types";
import { PrimaryColors, PrimaryColorsItemType } from "@/utility/shared/colors";
import Database from "@/icons/General/Database";
import Forbidden from "@/icons/General/Forbidden";
import Tag from "@/icons/General/Tag";
import Logout from "@/icons/General/Logout";
import { usePathname } from "next/navigation";
import Capsule from "@/components/Capsule";

export default function Options() {
  type itemType = {
    name: string;
    color: PrimaryColorsItemType;
    Icon: IconComponent;
    link: string;
    onClick?: () => void;
  };

  const pathname = usePathname();

  const items: itemType[] = [
    {
      name: "برچسب‌ها",
      color: PrimaryColors.primary,
      Icon: Tag,
      link: `${pathname}/tags`,
    },
    {
      name: "پشتیبان‌گیری و بازیابی",
      color: PrimaryColors.primary,
      Icon: Database,
      link: `${pathname}/backup-restore`,
    },
    {
      name: "حذف همه داده‌ها",
      color: PrimaryColors.red,
      Icon: Forbidden,
      link: `${pathname}/delete-all`,
    },
    {
      name: "ورود اطلاعات از فایل اکسل",
      color: PrimaryColors.primary,
      Icon: Database,
      link: `${pathname}/import`,
    },
    {
      name: "حریم خصوصی",
      color: PrimaryColors.primary,
      Icon: Database,
      link: "/privacy",
    },
  ];

  return (
    <div className="p-7.5 grid gap-15">
      <div className="grid gap-7.5">
        <NavbarTitle title="امکانات">
          <Capsule
            onClick={() =>
              fetch("/api/auth/logout", { method: "POST" }).finally(() => {
                location.replace("/login");
              })
            }
            Icon={Logout}
            className="text-expense-primary"
          >
            خروج از حساب
          </Capsule>
        </NavbarTitle>
      </div>

      <div className="grid gap-5">
        {items.map((item, index) => {
          const { name, color, Icon, link, onClick } = item;

          return (
            <ListElement
              key={index}
              iconColor={color}
              Icon={Icon}
              href={link}
              onClick={onClick}
            >
              {name}
            </ListElement>
          );
        })}
      </div>
    </div>
  );
}
