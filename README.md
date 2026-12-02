# Collective Blicca Blocktemplates

Composite blocks for the Aurora editor, inserted from Composite Block Templates edited as content

## Features

- Compatible with Plone 6.0+

## Installation

Add `collective.blicca.blocktemplates` to your project's dependencies:

```python
# In your pyproject.toml
dependencies = [
    "collective.blicca.blocktemplates",
    # ...
]
```

Then activate the addon in your Plone site's control panel or via GenericSetup.

## Development

### Setup

```bash
# Clone the repository
git clone https://github.com/collective/collective.blicca.blocktemplates.git
cd collective.blicca.blocktemplates

# Create virtual environment
python -m venv venv
source venv/bin/activate

# Install in development mode
pip install -e ".[test]"
```

### Running Tests

```bash
pytest
```

### Running Tests with Coverage

```bash
pytest --cov=collective.blicca.blocktemplates --cov-report=html
```

## License

GPL-2.0-or-later

## Author

Maik Derstappen <md@derico.de>
