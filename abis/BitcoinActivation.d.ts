import { Address, AddressMap, ExtendedAddressMap, SchnorrSignature } from '@btc-vision/transaction';
import { CallResult, OPNetEvent, IOP_NETContract } from 'opnet';

// ------------------------------------------------------------------
// Event Definitions
// ------------------------------------------------------------------

// ------------------------------------------------------------------
// Call Results
// ------------------------------------------------------------------

/**
 * @description Represents the result of the activate function call.
 */
export type Activate = CallResult<
    {
        success: boolean;
    },
    OPNetEvent<never>[]
>;

/**
 * @description Represents the result of the getUserActivations function call.
 */
export type GetUserActivations = CallResult<
    {
        activations: bigint;
    },
    OPNetEvent<never>[]
>;

/**
 * @description Represents the result of the getTotalActivations function call.
 */
export type GetTotalActivations = CallResult<
    {
        total: bigint;
    },
    OPNetEvent<never>[]
>;

/**
 * @description Represents the result of the getTotalUsers function call.
 */
export type GetTotalUsers = CallResult<
    {
        total: bigint;
    },
    OPNetEvent<never>[]
>;

/**
 * @description Represents the result of the getUserStatus function call.
 */
export type GetUserStatus = CallResult<
    {
        status: string;
    },
    OPNetEvent<never>[]
>;

/**
 * @description Represents the result of the getContractInfo function call.
 */
export type GetContractInfo = CallResult<
    {
        totalActivations: bigint;
        totalUsers: bigint;
        contractAddress: Address;
    },
    OPNetEvent<never>[]
>;

/**
 * @description Represents the result of the onOP20Received function call.
 */
export type OnOP20Received = CallResult<
    {
        retval: number;
    },
    OPNetEvent<never>[]
>;

// ------------------------------------------------------------------
// IBitcoinActivation
// ------------------------------------------------------------------
export interface IBitcoinActivation extends IOP_NETContract {
    activate(): Promise<Activate>;
    getUserActivations(user: Address): Promise<GetUserActivations>;
    getTotalActivations(): Promise<GetTotalActivations>;
    getTotalUsers(): Promise<GetTotalUsers>;
    getUserStatus(user: Address): Promise<GetUserStatus>;
    getContractInfo(): Promise<GetContractInfo>;
    onOP20Received(from: Address, to: Address, amount: bigint, data: Uint8Array): Promise<OnOP20Received>;
}
