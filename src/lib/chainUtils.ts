import { Address, erc20Abi, zeroAddress } from "viem";
import { Chain } from "./chains";
import { getPublicClient } from "./publicClient";

export async function getTokenBalance(
  chain: Chain,
  token: Address,
  userAddress: Address
) {
  const publicClient = getPublicClient(chain);
  if (token == zeroAddress) {
    const balance = await publicClient.getBalance({
      address: userAddress,
    });
    return balance;
  } else {
    const balance = await publicClient.readContract({
      address: token,
      abi: erc20Abi,
      functionName: "balanceOf",
      args: [userAddress],
    });
    return balance;
  }
}
