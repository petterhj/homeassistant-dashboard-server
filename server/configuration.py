import json
import tomllib
from configparser import ConfigParser
from pathlib import Path

from yaml import (
    add_constructor,
    load as yaml_load,
    SafeLoader,
    ScalarNode,
)
from yaml_include import Constructor as IncludeConstructor

from .exceptions import ConfigurationError


def _load_include(urlpath: str, file, loader_type):
    """Parse an included file by its extension, as pyyaml-include 1.x did."""
    suffix = Path(urlpath).suffix.lower()

    if suffix == ".json":
        return json.load(file)
    if suffix == ".toml":
        return tomllib.load(file)
    if suffix == ".txt":
        return file.read().decode("utf-8")
    if suffix == ".ini":
        parser = ConfigParser()
        parser.read_string(file.read().decode("utf-8"))
        return {s: dict(parser[s]) for s in parser.sections()}

    return yaml_load(file, Loader=loader_type)


def secret_constructor(base_path: Path) -> str:
    """Read secret from secrets file."""

    def _get_secret(loader: SafeLoader, node: ScalarNode) -> str:
        secrets_file_path = base_path / "secrets.yaml"

        if not secrets_file_path.exists():
            raise ConfigurationError(
                f"Could not locate {secrets_file_path.resolve()}",
            )

        with open(secrets_file_path, "r") as secrets_file:
            secrets = yaml_load(secrets_file, Loader=SafeLoader)

            if not secrets.get(node.value):
                raise ConfigurationError(
                    f"Secret `{node.value}` not found in `secrets.yaml`"
                )

            return secrets.get(node.value)

    return _get_secret


def yaml_loader(base_path: Path):
    """Add constructors to the PyYAML loader."""
    loader = SafeLoader
    add_constructor(
        "!include",
        IncludeConstructor(base_dir=base_path, custom_loader=_load_include),
        loader,
    )
    loader.add_constructor("!secret", secret_constructor(base_path))
    return loader
