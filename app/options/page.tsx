"use client";

import ListElement from "@/components/ListElement";
import NavbarTitle from "@/components/NavbarTitle";
import { PrimaryColors } from "@/utility/shared/colors";
import Database from "@/icons/General/Database";
import Forbidden from "@/icons/General/Forbidden";
import Tag from "@/icons/General/Tag";
import { usePathname } from "next/navigation";

export default function Options() {
  const pathname = usePathname();
  const items = [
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
      link: `${pathname}/privacy`,
    },
  ];

  return (
    <div className="p-7.5 grid gap-15">
      <div className="grid gap-7.5">
        <NavbarTitle title="امکانات" />
      </div>

      <div className="grid gap-5">
        {items.map((item, index) => {
          const { name, color, Icon, link } = item;

          return (
            <ListElement key={index} iconColor={color} Icon={Icon} href={link}>
              {name}
            </ListElement>
          );
        })}
      </div>
    </div>
  );
}
