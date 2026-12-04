import Bank from "@/icons/Accounts/Bank";
import Book from "@/icons/Accounts/Book";
import Candle from "@/icons/Accounts/Candle";
import CryptoCoin from "@/icons/Accounts/CryptoCoin";
import Wallet from "@/icons/Accounts/Wallet";

/**
 * Defines `Account Types` object
 *
 * Every account is one of these types
 *
 * Every Account Type haves:
 * - `name`: This is account type display name
 * - `icon`: this is account type icon
 */

export const AccountTypes = {
  Bank: {
    name: "حساب بانکی",
    icon: Bank,
  },

  Wallet: {
    name: "کیف پول نقدی",
    icon: Wallet,
  },

  Invest: {
    name: "سرمایه‌گذاری",
    icon: Candle,
  },

  Crypto: {
    name: "کیف‌پول دیجیتالی",
    icon: CryptoCoin,
  },

  Book: {
    name: "دفتر",
    icon: Book,
  },
} as const;
