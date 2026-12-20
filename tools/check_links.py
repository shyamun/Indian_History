#!/usr/bin/env python3
"""Check the sources listed in the content files.

Usage (from the repository root or from tools/):
    python3 tools/check_links.py            # offline checks only
    python3 tools/check_links.py --online   # also open every address
    python3 tools/check_links.py --online --host openlibrary.org
    python3 tools/check_links.py --list > sources.tsv   # every source, one per line

What it looks at: every "sources" list (event pages, chapters, life stories,
dynasty pages) and every "src" item of the freedom-struggle entries
("wp:<title>" means the English Wikipedia article of that title).

Offline checks: the address is https, has a host and no spaces, Wikipedia
addresses point at an article, no address is listed twice for one page, and
how many sources are still marked "unverified".

Online checks (--online): each address is opened once (HEAD, then GET if the
site refuses HEAD) and the HTTP status is reported. A status of 200 only means
the page exists. It does not mean the page supports what the text says, so the
script never removes "unverified"; a person does that after reading the page.

Uses only the Python standard library.
"""
import argparse
import collections
import glob
import json
import os
import re
import sys
import urllib.error
import urllib.parse
import urllib.request

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
CONTENT = os.path.join(ROOT, 'content')
AGENT = 'Itihasa-link-check/1.0 (+https://github.com/shyamun/Indian_History)'


def wp_url(title):
    return 'https://en.wikipedia.org/wiki/' + urllib.parse.quote(title.replace(' ', '_'), safe='_(),\'')


def collect():
    """Yield (file, label, url, unverified, list id) for every source in English content."""
    for path in sorted(glob.glob(os.path.join(CONTENT, '**', '*.json'), recursive=True)):
        rel = os.path.relpath(path, ROOT)
        if os.sep + 'i18n' + os.sep in path:
            continue
        try:
            data = json.load(open(path, encoding='utf-8'))
        except (ValueError, OSError) as exc:
            print(f'{rel}: cannot read ({exc})', file=sys.stderr)
            continue
        yield from walk(rel, data)


def walk(rel, node):
    if isinstance(node, dict):
        for key, val in node.items():
            if key == 'sources' and isinstance(val, list):
                for s in val:
                    if isinstance(s, dict) and s.get('url'):
                        yield rel, s.get('title', ''), s['url'], bool(s.get('unverified')), id(val)
            elif key == 'src' and isinstance(val, list):
                for s in val:
                    if isinstance(s, str):
                        url = wp_url(s[3:]) if s.startswith('wp:') else s
                        yield rel, s, url, True, id(val)
            else:
                yield from walk(rel, val)
    elif isinstance(node, list):
        for item in node:
            yield from walk(rel, item)


def offline_problems(rows):
    problems = []
    seen = collections.defaultdict(set)
    for rel, label, url, _, lid in rows:
        parts = urllib.parse.urlsplit(url)
        if parts.scheme != 'https':
            problems.append((rel, url, 'not https'))
        if not parts.netloc:
            problems.append((rel, url, 'no host'))
        if re.search(r'\s', url):
            problems.append((rel, url, 'contains a space'))
        if parts.netloc.endswith('wikipedia.org') and not parts.path.startswith('/wiki/'):
            problems.append((rel, url, 'Wikipedia address is not an article'))
        if url in seen[(rel, lid)]:
            problems.append((rel, url, 'listed twice in the same source list'))
        seen[(rel, lid)].add(url)
    return problems


def check_online(url, timeout):
    for method in ('HEAD', 'GET'):
        req = urllib.request.Request(url, method=method, headers={'User-Agent': AGENT})
        try:
            with urllib.request.urlopen(req, timeout=timeout) as resp:
                return str(resp.status), resp.geturl()
        except urllib.error.HTTPError as exc:
            if method == 'HEAD' and exc.code in (403, 405, 501):
                continue
            return str(exc.code), url
        except Exception as exc:  # network refused, timeout, bad certificate
            return 'error: ' + type(exc).__name__, url
    return 'error', url


def main():
    if hasattr(__import__('signal'), 'SIGPIPE'):
        import signal
        signal.signal(signal.SIGPIPE, signal.SIG_DFL)  # allow piping into head
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('--online', action='store_true', help='open every address')
    ap.add_argument('--host', help='only addresses on this host (with --online or --list)')
    ap.add_argument('--timeout', type=float, default=15)
    ap.add_argument('--list', action='store_true', help='print every source as tab-separated lines')
    args = ap.parse_args()

    rows = list(collect())
    if args.host:
        rows = [r for r in rows if urllib.parse.urlsplit(r[2]).netloc.endswith(args.host)]

    if args.list:
        for rel, label, url, unv, _ in rows:
            print('\t'.join([rel, url, 'unverified' if unv else 'checked', label]))
        return 0

    urls = sorted({r[2] for r in rows})
    hosts = collections.Counter(urllib.parse.urlsplit(u).netloc for u in urls)
    print(f'{len(rows)} sources in {len({r[0] for r in rows})} files, {len(urls)} different addresses; '
          f'{sum(1 for r in rows if r[3])} marked unverified.')
    print('Addresses by host: ' + ', '.join(f'{h} {n}' for h, n in hosts.most_common()))

    problems = offline_problems(rows)
    print(f'\nOffline problems: {len(problems)}')
    for rel, url, why in problems:
        print(f'  {rel}: {why}: {url}')

    if args.online:
        print('\nOnline check:')
        results = collections.Counter()
        bad = []
        for i, url in enumerate(urls, 1):
            status, final = check_online(url, args.timeout)
            results[status.split(':')[0]] += 1
            if status != '200':
                bad.append((status, url, final))
            if i % 50 == 0:
                print(f'  ... {i} of {len(urls)}', file=sys.stderr)
        print('  Results: ' + ', '.join(f'{k} {v}' for k, v in results.most_common()))
        for status, url, final in bad:
            print(f'  {status}: {url}' + (f' -> {final}' if final != url else ''))
        users = collections.defaultdict(list)
        for rel, _, url, _, _ in rows:
            users[url].append(rel)
        if bad:
            print('\nFiles that use an address that did not answer 200:')
            for status, url, _ in bad:
                print(f'  {url}: ' + ', '.join(sorted(set(users[url]))))
    return 1 if problems else 0


if __name__ == '__main__':
    sys.exit(main())
