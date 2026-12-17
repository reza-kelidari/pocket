
/**
 * @fileoverview Archived Account Read-Only Ledger Page
 *
 * Displays the transactions of an archived account for inspection only.
 * Reuses the server-computed ledger endpoint (`/api/accounts/[id]/ledger`)
 * but renders rows without any swipe/edit/delete affordances.
 *
 * Route: `/accounts/archived/[id]`
 */

"use client";

import Capsule from "@/components/Capsule";
import CapsuleLoading from "@/components/Skeletons/CapsuleLoading";
import NavbarTitle from "@/components/NavbarTitle";
import TransactionItem from "@/components/TransactionItem";
import TransactionItemLoading from "@/components/Skeletons/TransactionItemLoading";
import TimeWindow from "@/components/TimeWindow";
import { useTimeWindow } from "@/utility/shared/useTimeWindow";
import { AccountType } from "@/utility/accounts/types";
import { getAll, getBalances, getItem } from "@/utility/db/Database";
import { DatabaseStores } from "@/utility/keys/database";
import { TransactionType } from "@/utility/shared/transactionTypes";
import { DEFAULT_TIME_WINDOW } from "@/app/transactions/methods";
import { use, useCallback, useEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useTimeFilterOptions } from "@/utility/shared/useTimeFilterOptions";
import useBalances from "@/utility/balance/service/useBalances";
import { AccountColors } from "@/utility/shared/colors";
import Left from "@/icons/General/Left";
import Archive from "@/icons/General/Archive";

type LedgerTransaction = TransactionType & { balanceAfter: number };

interface LedgerResponse {
  balanceBefore: number;
  transactions: LedgerTransaction[];
}

export default function ArchivedAccountLedger({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id: accountID } = use(params);
  const searchParams = useSearchParams();
  const router = useRouter();
  const { accountsStore } = DatabaseStores;
  const { setBalances } = useBalances();

  const timeParam = searchParams.get("time");
  const [timeFilter, setTimeFilter] = useState<number>(
    timeParam ? Number(timeParam) : DEFAULT_TIME_WINDOW,
  );

  const [account, setAccount] = useState<AccountType | undefined>();
  const [accounts, setAccounts] = useState<AccountType[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [ledgerData, setLedgerData] = useState<LedgerResponse | null>(null);
  const [isLedgerLoading, setIsLedgerLoading] = useState(false);

  const isMountedRef = useRef(true);
  const tw = useTimeWindow();
  const timeFilterOptions = useTimeFilterOptions();

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  // ─── Load account + all accounts ─────────────────────────────
  useEffect(() => {
    if (!accountID) {
      router.replace("/accounts/archived");
      return;
    }
    (async () => {
      setIsLoading(true);
      const [acc, accs] = await Promise.all([
        getItem<AccountType>(accountsStore, accountID),
        getAll<AccountType>(accountsStore),
      ]);
      if (!isMountedRef.current) return;
      // Not an archived account? Send the user to the regular page.
      if (!acc) {
        router.replace("/accounts/archived");
        return;
      }
      if (!acc.archived) {
        router.replace(`/accounts/${acc.id}`);
        return;
      }
      setAccount(acc);
      setAccounts(accs);
      setIsLoading(false);
    })();
  }, [accountID, accountsStore, router]);

  // ─── Fetch read-only ledger ─────────────────────────────────
  const fetchLedger = useCallback(async () => {
    if (!accountID) return;
    setIsLedgerLoading(true);
    try {
      const res = await fetch(
        `/api/accounts/${accountID}/ledger?time=${timeFilter}`,
      );
      if (!isMountedRef.current) return;
      if (res.status === 401) {
        router.replace("/splash");
        return;
      }
      if (!res.ok) throw new Error("Ledger fetch failed");
      const data: LedgerResponse = await res.json();
      if (isMountedRef.current) setLedgerData(data);
    } catch (err) {
      console.error("Failed to fetch ledger:", err);
    } finally {
      if (isMountedRef.current) setIsLedgerLoading(false);
    }
  }, [accountID, timeFilter, router]);

  useEffect(() => {
    if (account) fetchLedger();
  }, [account, fetchLedger]);

  /**
   * Applies a new time window and refreshes the ledger.
   *
   * @param time - The selected time window.
   */
  const handleTimeFilterChange = useCallback(
    (time: number) => {
      setTimeFilter(time);
      tw.close();
      window.scrollTo({ top: 0, behavior: "instant" });
    },
    [tw],
  );

  // Keep shared balance store fresh for the account rows
  useEffect(() => {
    (async () => {
      const freshBalances = await getBalances();
      if (freshBalances) setBalances(freshBalances);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!accountID) return null;

  const accountColor = AccountColors[account?.color ?? "black"];

  const currentTimeFilterName =
    timeFilterOptions.find((o) => o.time === timeFilter)?.name ??
    "۳۰ روز گذشته";

  return (
    <div className="p-7.5 flex flex-col gap-15 w-full max-w-full min-w-0 overflow-x-hidden min-h-screen">
      <div className="flex flex-col gap-15 w-full min-w-0">
        <NavbarTitle
          title={isLoading ? "جزئیات حساب" : (account?.name ?? "")}
          onClick={() => router.replace("/accounts/archived")}
        >
          <div className="flex items-center gap-2">
            {isLoading ? (
              <CapsuleLoading />
            ) : (
              <Capsule
                Icon={Archive}
                href="/accounts/archived"
                className="animate-fade-in"
              >
                آرشیو
              </Capsule>
            )}
          </div>
        </NavbarTitle>
      </div>

      {isLoading || !account ? (
        <div className="grid gap-4">
          <TransactionItemLoading />
          <TransactionItemLoading />
          <TransactionItemLoading />
        </div>
      ) : (
        <div className="flex flex-col gap-8 animate-fade-in">
          <div className="flex justify-between items-center gap-2">
            <h2 className="text-lg font-bold">
              {`گردش حساب ${account.name}`}
              <div className="w-6 h-0.75 bg-primary rounded-xl"></div>
            </h2>

            <div className="relative" ref={tw.dropdownRef}>
              <button
                type="button"
                onClick={tw.toggle}
                className={`border px-2.5 py-2 rounded-4xl text-xs flex items-center gap-1 text-nowrap cursor-pointer ${accountColor.surface} ${accountColor.border} ${accountColor.text}`}
              >
                {currentTimeFilterName}
                <Left height={15} width={15} className="fill-current" />
              </button>
              <TimeWindow
                isMounted={tw.isMounted}
                isVisible={tw.isVisible}
                options={timeFilterOptions}
                onSelect={handleTimeFilterChange}
                activeTime={timeFilter}
                align="left"
              />
            </div>
          </div>

          <p className="text-[10px] text-secondary">
            این حساب آرشیو شده است؛ تراکنش‌های آن فقط قابل مشاهده هستند.
          </p>

          {isLedgerLoading ? (
            <div className="flex flex-col w-full gap-4">
              {[0, 1, 2, 3, 4].map((item) => (
                <TransactionItemLoading key={item} />
              ))}
            </div>
          ) : ledgerData && ledgerData.transactions.length > 0 ? (
            <div className="flex flex-col w-full gap-4">
              {ledgerData.transactions.map((transaction) => (
                <TransactionItem
                  key={transaction.id}
                  account={account}
                  transaction={transaction}
                  accounts={accounts}
                  balanceAfter={transaction.balanceAfter}
                />
              ))}
              <div className="flex items-center justify-between px-2 pt-3 border-t border-elements-border">
                <span className="text-[9px] text-secondary">
                  موجودی ابتدای دوره
                </span>
                <span className="text-xs font-medium text-secondary">
                  {ledgerData.balanceBefore.toLocaleString("fa-ir")} ﷼
                </span>
              </div>
            </div>
          ) : (
            <div className="text-center text-xs text-secondary py-8">
              در این بازه زمانی تراکنشی ثبت نشده است.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
