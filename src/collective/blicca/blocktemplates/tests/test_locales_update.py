"""``locales/update.py`` updates the catalogs of the package it lies in."""

import os
import shutil
import subprocess
import sys
from pathlib import Path

import pytest

from collective.blicca.blocktemplates import locales


DOMAIN = "collective.blicca.blocktemplates"
CATALOG = f"de/LC_MESSAGES/{DOMAIN}.po"
RECORDER = """#!/bin/sh
echo "$PWD $(basename "$0") $*" >> "$CALLS_LOG"
echo "$I18NDUDE_OUTPUT"
"""


@pytest.fixture
def copied_locales(tmp_path):
    copy = tmp_path / "package" / "locales"
    (copy / CATALOG).parent.mkdir(parents=True)
    (copy / CATALOG).touch()
    (copy / "__pycache__").mkdir()
    shutil.copy(Path(locales.__file__).parent / "update.py", copy)
    return copy


@pytest.fixture
def run_update(tmp_path, copied_locales):
    """Run the script with recorders for the gettext tools; return the recorded calls."""
    tools = tmp_path / "bin"
    tools.mkdir()
    for name in ("i18ndude", "msginit"):
        (tools / name).write_text(RECORDER)
        (tools / name).chmod(0o755)
    log = tmp_path / "calls.log"
    path = f"{tools}{os.pathsep}{os.environ['PATH']}"

    def run_update(output="", exit_code=0):
        env = {**os.environ, "PATH": path, "CALLS_LOG": str(log), "I18NDUDE_OUTPUT": output}
        script = [sys.executable, str(copied_locales / "update.py")]
        assert subprocess.run(script, cwd=tmp_path, env=env).returncode == exit_code  # noqa: S603
        return log.read_text().splitlines()

    return run_update


def test_it_rebuilds_the_pot_from_the_package_before_it_syncs_the_catalogs(
    copied_locales, run_update
):
    rebuild, sync = run_update()
    assert rebuild.startswith(f"{copied_locales} i18ndude rebuild-pot --pot {DOMAIN}.pot ")
    assert rebuild.endswith(f" --create {DOMAIN} ..")
    assert sync == f"{copied_locales} i18ndude sync --pot {DOMAIN}.pot {CATALOG}"


def test_it_creates_the_catalog_of_a_new_language(copied_locales, run_update):
    (copied_locales / "fr").mkdir()
    _rebuild, create, sync = run_update()
    catalog = f"fr/LC_MESSAGES/{DOMAIN}.po"
    assert create == (
        f"{copied_locales} msginit --locale=fr --input={DOMAIN}.pot --output={catalog}"
    )
    assert (copied_locales / catalog).parent.is_dir()
    assert sync.endswith(f" {CATALOG} {catalog}")


def test_it_takes_only_language_folders_for_languages(copied_locales, run_update):
    run_update()
    assert not (copied_locales / "__pycache__" / "LC_MESSAGES").exists()


@pytest.mark.parametrize(
    "error",
    [
        "There was an error processing ../views/broken.pt",
        "There was an error in parsing ../profiles/default/broken.xml",
    ],
)
def test_it_keeps_the_translations_of_a_file_that_cannot_be_read(run_update, error):
    (rebuild,) = run_update(error, exit_code=1)
    assert "rebuild-pot" in rebuild
