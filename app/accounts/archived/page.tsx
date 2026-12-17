
/**
 * @fileoverview Archived Accounts Page
 *
 * Lists all archived accounts. Per account:
 * - Swiping to the right reveals the "خروج از آرشیو" (unarchive) action,
 *   which immediately restores the account to normal menus.
 * - Tapping the account navigates to its read-only ledger view where
 *   transactions can be inspected but not edited or deleted.
 *
 * Route: `/accounts/archived`
 */

"use client";

import AccountsListElement from "@/components/AccountsListElement";
import NavbarTitle from "@/components/NavbarTitle";
import SwipeableElement from "@/components/SwipeableElement";
import Description from "@/components/Description";
import Archive from "@/icons/General/Archive";
import useBalances from "@/utility/balance/service/useBalances";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { AccountType } from "@/utility/accounts/types";
import { putItem } from "@/utility/db/Database";
import { DatabaseStores } from "@/utility/keys/database";
import AccountsListElementLoading from "@/components/Skeletons/AccountsListElementLoading";
import { useBalancesAndAccounts } from "@/utility/shared/useBalancesAndAccounts";
import { MessageType } from "@/app/message/page";

export default function ArchivedAccounts() {
  const [accounts, setAccounts] = useState<AccountType[]>([]);
  const { accountsStore } = DatabaseStores;
  const { getBalances } = useBalances();
  const router = useRouter();
  const [openItemId, setOpenItemId] = useState<string | null>(null);
  const [dragCounter, setDragCounter] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const fetchAll = useBalancesAndAccounts();

  useEffect(() => {
    (async () => {
      try {
        const { accounts } = await fetchAll();
        setAccounts(accounts);
      } catch (error) {
        console.error("Failed to load accounts:", error);
      } finally {
        setIsLoading(false);
      }
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (openItemId === null) return;
    const handleCloseAll = () => setOpenItemId(null);
    const timer = setTimeout(() => {
      window.addEventListener("mouseup", handleCloseAll);
      window.addEventListener("touchend", handleCloseAll);
    }, 0);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("mouseup", handleCloseAll);
      window.removeEventListener("touchend", handleCloseAll);
    };
  }, [openItemId]);

  const archivedAccounts = accounts
    .filter((account) => account.archived)
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  /**
   * Unarchives the account (removes the flag) and refreshes local state.
   *
   * @param account - The account to restore.
   */
  const handleUnarchive = async (account: AccountType): Promise<void> => {
    try {
      await putItem(accountsStore, { ...account, archived: false });
      await fetchAll();
      setAccounts((prev) =>
        prev.map((acc) =>
          acc.id === account.id ? { ...acc, archived: false } : acc,
        ),
      );
      const message: MessageType = {
        title: "خروج از آرشیو انجام شد",
        type: "done",
        message: [
          `حساب ${account.name} از آرشیو خارج شد و دوباره در فهرست حساب‌ها نمایش داده می‌شود.`,
        ],
      };
      sessionStorage.setItem("message", JSON.stringify(message));
      router.push("/message");
    } catch (error) {
      console.error("Failed to unarchive account:", error);
      const message: MessageType = {
        title: "خطا در خروج از آرشیو",
        type: "error",
        message: ["لطفاً دوباره تلاش کنید."],
      };
      sessionStorage.setItem("message", JSON.stringify(message));
      router.push("/message");
    }
  };

  return (
    <div className="p-7.5 grid gap-15">
      <div className="grid gap-7.5">
        <NavbarTitle title="حساب‌های آرشیو‌شده" disabled />
      </div>

      <Description>
        برای خروج از آرشیو، حساب را به راست بکشید. با لمس هر حساب، تراکنش‌های آن
        به‌صورت فقط خواندنی نمایش داده می‌شود.
      </Description>

      {isLoading ? (
        <div className="grid gap-5">
          <AccountsListElementLoading />
          <AccountsListElementLoading />
        </div>
      ) : archivedAccounts.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-10 py-15 animate-fade-in">
          <Archive className="fill-secondary" height={75} width={75} />
          <Description>هیچ حساب آرشیو‌شده‌ای وجود ندارد.</Description>
        </div>
      ) : (
        <div className="grid gap-5 animate-fade-in">
          {archivedAccounts.map((account) => (
            <SwipeableElement
              key={account.id}
              isOpen={openItemId === account.id}
              onOpenChange={(open) =>
                setOpenItemId(open ? account.id : null)
              }
              onCloseOthers={() => {
                setOpenItemId(null);
                setDragCounter((c) => c + 1);
              }}
              cancelConfirmSignal={dragCounter}
              onUnarchive={() => handleUnarchive(account)}
            >
              <AccountsListElement
                account={account}
                balances={getBalances()}
                href={`/accounts/archived/${account.id}`}
              />
            </SwipeableElement>
          ))}
        </div>
      )}
    </div>
  );
}
