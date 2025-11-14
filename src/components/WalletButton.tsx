import { useState } from "react";
import {
  ConnectButton,
  useCurrentAccount,
  useDisconnectWallet,
  useAccounts,
  useSwitchAccount,
} from "@mysten/dapp-kit";
import {
  Button,
  DropdownMenu,
  Flex,
  Text,
  Box,
} from "@radix-ui/themes";
import { CopyIcon, ExitIcon, CheckIcon, PersonIcon } from "@radix-ui/react-icons";

export function WalletButton() {
  const currentAccount = useCurrentAccount();
  const accounts = useAccounts();
  const { mutate: disconnect } = useDisconnectWallet();
  const { mutate: switchAccount } = useSwitchAccount();
  const [copied, setCopied] = useState(false);

  const handleCopyAddress = async () => {
    if (currentAccount?.address) {
      await navigator.clipboard.writeText(currentAccount.address);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleSwitchAccount = (account: typeof accounts[0]) => {
    switchAccount({ account });
  };

  const formatAddress = (address: string) => {
    return `${address.slice(0, 6)}...${address.slice(-4)}`;
  };

  if (!currentAccount) {
    return <ConnectButton />;
  }

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger>
        <Button variant="soft" style={{ cursor: "pointer" }}>
          <Flex align="center" gap="2">
            <Box
              style={{
                width: "8px",
                height: "8px",
                borderRadius: "50%",
                backgroundColor: "var(--green-9)",
              }}
            />
            <Text size="2" weight="medium">
              {formatAddress(currentAccount.address)}
            </Text>
          </Flex>
        </Button>
      </DropdownMenu.Trigger>

      <DropdownMenu.Content>
        <DropdownMenu.Item onClick={handleCopyAddress}>
          <Flex align="center" gap="2">
            {copied ? (
              <>
                <CheckIcon />
                <Text>Copied!</Text>
              </>
            ) : (
              <>
                <CopyIcon />
                <Text>Copy Address</Text>
              </>
            )}
          </Flex>
        </DropdownMenu.Item>

        {accounts.length > 1 && (
          <>
            <DropdownMenu.Separator />
            <DropdownMenu.Label>
              <Text size="1" color="gray">
                Switch Account
              </Text>
            </DropdownMenu.Label>
            {accounts.map((account) => (
              <DropdownMenu.Item
                key={account.address}
                onClick={() => handleSwitchAccount(account)}
                disabled={account.address === currentAccount.address}
              >
                <Flex align="center" gap="2">
                  <PersonIcon />
                  <Flex direction="column" gap="1">
                    <Text size="2" weight={account.address === currentAccount.address ? "bold" : "regular"}>
                      {formatAddress(account.address)}
                    </Text>
                    {account.label && (
                      <Text size="1" color="gray">
                        {account.label}
                      </Text>
                    )}
                  </Flex>
                  {account.address === currentAccount.address && (
                    <Text size="1" color="green">
                      ✓
                    </Text>
                  )}
                </Flex>
              </DropdownMenu.Item>
            ))}
          </>
        )}

        <DropdownMenu.Separator />

        <DropdownMenu.Item onClick={() => disconnect()} color="red">
          <Flex align="center" gap="2">
            <ExitIcon />
            <Text>Disconnect</Text>
          </Flex>
        </DropdownMenu.Item>
      </DropdownMenu.Content>
    </DropdownMenu.Root>
  );
}
