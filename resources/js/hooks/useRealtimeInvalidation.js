import { useEffect, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { HubConnectionBuilder, LogLevel } from "@microsoft/signalr";
import { getToken } from "../lib/apiClient";

/**
 * Subscribes to a SignalR hub and invalidates query families when events arrive.
 */
export const useRealtimeInvalidation = ({ hubPath, eventsToInvalidate }) => {
	const queryClient = useQueryClient();
	const connRef = useRef(null);
	const [isLive, setIsLive] = useState(false);

	useEffect(() => {
		let disposed = false;
		const token = getToken();
		if (!token) return undefined;

		const conn = new HubConnectionBuilder()
			.withUrl(hubPath, { accessTokenFactory: () => getToken() })
			.withAutomaticReconnect()
			.configureLogging(LogLevel.Warning)
			.build();

		Object.entries(eventsToInvalidate).forEach(([eventName, queryKeys]) => {
			conn.on(eventName, () => {
				queryKeys.forEach((queryKey) => {
					queryClient.invalidateQueries({ queryKey });
				});
			});
		});

		conn.onreconnected(() => setIsLive(true));
		conn.onclose(() => {
			if (!disposed) setIsLive(false);
		});

		conn
			.start()
			.then(() => {
				if (!disposed) setIsLive(true);
			})
			.catch(() => setIsLive(false));

		connRef.current = conn;

		return () => {
			disposed = true;
			if (connRef.current) {
				connRef.current.stop();
			}
		};
	}, [eventsToInvalidate, hubPath, queryClient]);

	return { isLive };
};
