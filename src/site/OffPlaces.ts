import { TRAVEL } from "./OffPassions";
const RAD = Math.PI / 180;
export const SEA: [number, number] = [47.61, -122.33];
/* city centres; Kashmir and Kerala are measured to Srinagar and Kochi */
const AT: Record<string, [number, number]> = { "Los Angeles": [34.05, -118.24], "Las Vegas": [36.17, -115.14], Dubai: [25.2, 55.27], Mumbai: [19.08, 72.88], "New Delhi": [28.61, 77.21], Shimla: [31.1, 77.17], Kashmir: [34.08, 74.8], Pune: [18.52, 73.86], Goa: [15.49, 73.83], Chennai: [13.08, 80.27], Kerala: [9.93, 76.27] };
const km = ([la, lo]: [number, number]) => 6371 * Math.acos(Math.sin(SEA[0] * RAD) * Math.sin(la * RAD) + Math.cos(SEA[0] * RAD) * Math.cos(la * RAD) * Math.cos((lo - SEA[1]) * RAD));
export type Place = { place: string; at: [number, number]; km: number };
export const near = (n: number) => (Math.round(n / 100) * 100).toLocaleString("en-US");
export const PLACES: Place[] = TRAVEL.filter(t => AT[t.place]).map(t => ({ place: t.place, at: AT[t.place], km: km(AT[t.place]) })).sort((a, b) => a.km - b.km);
export const HOME = PLACES.find(p => p.place === "Mumbai")!;
