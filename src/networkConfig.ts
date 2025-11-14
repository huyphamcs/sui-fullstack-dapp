import { getFullnodeUrl } from "@mysten/sui/client";
import {
  DEVNET_COUNTER_PACKAGE_ID,
  TESTNET_COUNTER_PACKAGE_ID,
  MAINNET_COUNTER_PACKAGE_ID,
  DEVNET_BLACKJACK_PACKAGE_ID,
  TESTNET_BLACKJACK_PACKAGE_ID,
  MAINNET_BLACKJACK_PACKAGE_ID,
  DEVNET_TICTACTOE_PACKAGE_ID,
  TESTNET_TICTACTOE_PACKAGE_ID,
  MAINNET_TICTACTOE_PACKAGE_ID,
  TESTNET_PACKAGE_ID,
} from "./constants.ts";
import { createNetworkConfig } from "@mysten/dapp-kit";

const { networkConfig, useNetworkVariable, useNetworkVariables } =
  createNetworkConfig({
    devnet: {
      url: getFullnodeUrl("devnet"),
      variables: {
        counterPackageId: DEVNET_COUNTER_PACKAGE_ID,
        blackjackPackageId: DEVNET_BLACKJACK_PACKAGE_ID,
        tictactoePackageId: DEVNET_TICTACTOE_PACKAGE_ID,
      },
    },
    testnet: {
      url: getFullnodeUrl("testnet"),
      variables: {
        counterPackageId: TESTNET_PACKAGE_ID,
        blackjackPackageId: TESTNET_PACKAGE_ID,
        tictactoePackageId: TESTNET_PACKAGE_ID,
      },
    },
    mainnet: {
      url: getFullnodeUrl("mainnet"),
      variables: {
        counterPackageId: MAINNET_COUNTER_PACKAGE_ID,
        blackjackPackageId: MAINNET_BLACKJACK_PACKAGE_ID,
        tictactoePackageId: MAINNET_TICTACTOE_PACKAGE_ID,
      },
    },
  });

export { useNetworkVariable, useNetworkVariables, networkConfig };
