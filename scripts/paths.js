import { fileURLToPath } from 'node:url';
export const root = fileURLToPath(new URL('..', import.meta.url));
export const PB_VERSION = '0.43.1';
// SHA-256 of each release zip, from checksums.txt of the PocketBase 0.43.1 release. Setup refuses a zip that does not match.
export const PB_SHA256 = {
  darwin_amd64: '6b918e5beedde27153be01a2682b5a1c945cdf9a4c2e8cbe06e0bf6b97c77126',
  darwin_arm64: '4b6da7b3a030d21e730654c57acf3eae40111ebccd86f16472b8b6d4fbc660d0',
  linux_amd64: '1e36956cd0bffa047fc62974cb42d190964eb33658952c9dbf9bd3aa3d5b3d2f',
  linux_arm64: '40ca5775a17bd2d8d92e5caac839e8e3a7e560043648dcb00f00bf6dc3ae80a0',
  windows_amd64: '79083543857919f18bb53a946f1635393ddfa48d0d0d1914c43e6f611dc0e91f',
  windows_arm64: '91a83af09d18c6a9533039e1bbb0f931ba2d9ed0cf0a544e6e8b4782669097e8',
};
export const migrationsDir = fileURLToPath(new URL('../pb/pb_migrations', import.meta.url));
export const dataDir = fileURLToPath(new URL('../pb/pb_data', import.meta.url));
export const pocketbasePath = () => fileURLToPath(new URL(`../pb/pocketbase${process.platform === 'win32' ? '.exe' : ''}`, import.meta.url));
