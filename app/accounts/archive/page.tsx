
"use client";

import Button from "@/components/Button";
import Capsule from "@/components/Capsule";
import CapsuleLoading from "@/components/Skeletons/CapsuleLoading";
import NavbarTitle from "@/components/NavbarTitle";
import Archive from "@/icons/General/Archive";
import Description from "@/components/Description";
import { AccountColors } from "@/utility/shared/colors";
import { DatabaseStores } from "@/utility/keys/database";
import { getItem, putItem } from "@/utility/db/Database";
import { AccountType } from "@/utility/accounts/types";
import { useRouter, useSearchParams } from "next/navigation";
import { JSX, useEffect, useState } from "react";
import { MessageType } from "@/app/message/page";
import { useAccountsAndTransactions } from "@/utility/shared/useAccountsAndTransactions";

/**
 * @fileoverview Account archive confirmation page.
 *
 * Archiving is a soft, fully reversible action:
 * - No transaction is deleted or modified.
 * - The account stops appearing in account menus/pickers (e.g. selecting
 *   the account of a new transaction), but its transactions keep counting
 *   in analysis, charts, balances and the opposite side of transfers.
 * - The account must be unarchived before it can be used for new
 *   transactions again.
 *
 * Default accounts can never be archived.
 */

export default function AccountArchive(): JSX.Element | null {
  const searchParams = useSearchParams();
  const accountID = searchParams.get("id") ?? "";
  const router = useRouter();
  const { accountsStore } = DatabaseStores;
  const fetchAll = useAccountsAndTransactions();

  const [account, setAccount] = useState<AccountType | undefined>(undefined);
  const [isRedirecting, setIsRedirecting] = useState(false);

  useEffect(() => {
    if (!accountID) {
      router.replace("/accounts");
      return;
    }
    let isMounted = true;
    (async () => {
      const acc = await getItem<AccountType>(accountsStore, accountID);
      if (!isMounted) return;
      if (!acc || acc.default) {
        // Unknown or default account — not archivable; go back to the list.
        setIsRedirecting(true);
        router.replace("/accounts");
        return;
      }
      setAccount(acc);
    })();
    return () => {
      isMounted = false;
    };
  }, [accountID, accountsStore, router]);

  const isDefault = account?.default ?? false;

  /**
   * Archives the account (soft flag only) and reports back to the user.
   */
  const handleArchive = async (): Promise<void> => {
    if (!account || isDefault) return;
    try {
      await putItem(accountsStore, { ...account, archived: true });
      await fetchAll();

      const message: MessageType = {
        title: "آرشیو انجام شد",
        type: "done",
        message: [
          `حساب ${account.name} آرشیو شد.`,
          "هیچ تراکنشی حذف نشده است؛ برای استفاده‌ی دوباره از این حساب، آن را از آرشیو خارج کنید.",
        ],
      };
      sessionStorage.setItem("message", JSON.stringify(message));
      router.replace("/message");
    } catch (error) {
      console.error("Failed to archive account:", error);
      const message: MessageType = {
        title: "خطا در آرشیو حساب",
        type: "error",
        message: ["لطفاً دوباره تلاش کنید."],
      };
      sessionStorage.setItem("message", JSON.stringify(message));
      router.replace("/message");
    }
  };

  // While loading or after a redirect, show a neutral loading shell.
  if (isRedirecting || !account) {
    return (
      <div className="p-7.5 grid gap-15">
        <div className="grid gap-7.5">
          <NavbarTitle title="آرشیو حساب" disabled>
            <CapsuleLoading />
          </NavbarTitle>
        </div>
        <div className="grid gap-4 animate-pulse">
          <div className="h-14 w-full bg-elements-background border border-elements-border rounded-2xl"></div>
          <div className="h-14 w-full bg-elements-background border border-elements-border rounded-2xl"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-7.5 grid gap-15">
      <div className="grid gap-7.5">
        <NavbarTitle title="آرشیو حساب" onClick={() => router.back()}>
          <Capsule Icon={Archive} onClick={handleArchive}>
            آرشیو کن
          </Capsule>
        </NavbarTitle>
      </div>

      <div className="grid place-content-center gap-7.5 p-7.5 min-h-[50vh] animate-fade-in">
        <div className="flex items-center justify-center gap-2">
          <Archive className="fill-primary" height={30} width={30} />
          <h1 className="text-xl font-bold">آرشیو حساب {account.name}</h1>
          <span
            className={`inline-block h-2 w-2 rounded-4xl ${AccountColors[account.color].primary}`}
          />
        </div>

        <div className="grid gap-5 justify-items-center">
          <Description>
            با آرشیو کردن این حساب، هیچ تراکنشی حذف نمی‌شود؛ تمام تراکنش‌های
            این حساب حفظ می‌شوند و در صفحه‌ی تحلیل درآمد‌ها و هزینه‌ها، نمودارها و
            تراکنش‌های انتقالِ حساب مقابل، مثل یک حساب معمولی محاسبه می‌شوند.
          </Description>
          <Description>
            تنها تفاوت این است که این حساب در لیست حساب‌ها و منوی انتخاب حساب
            برای تراکنش‌های جدید دیگر نمایش داده نمی‌شود.
          </Description>
          <Description>
            برای ثبت تراکنش جدید با این حساب، ابتدا باید آن را از حالت آرشیو
            خارج کنید. (از مسیر حساب‌ها ← حساب‌های آرشیو‌شده)
          </Description>
        </div>

        <div className="grid gap-4 w-full max-w-xs">
          <Button onClick={handleArchive}>آرشیو کن</Button>
          <Button secondary onClick={() => router.back()}>
            انصراف
          </Button>
        </div>
      </div>
    </div>
  );
}
