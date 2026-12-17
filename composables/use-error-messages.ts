interface ErrorMessages {
	notFound: string;
	unknown: string;
}

export function useErrorMessage(error: Ref<Error | null>, messages: ErrorMessages) {
	watch(
		error,
		(error) => {
			if (error != null) {
				if ("statusCode" in error && error.statusCode === 404) {
					throw createError({
						fatal: true,
						status: 404,
						statusText: messages.notFound,
					});
				} else {
					throw createError({
						fatal: true,
						status: 500,
						statusText: messages.unknown,
					});
				}
			}
		},
		{ immediate: true },
	);
}
