export function authFetch(url, token, opts = {}) {
    return fetch(url, {
        ...opts,
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
            ...opts.headers,
        },
    });
}
